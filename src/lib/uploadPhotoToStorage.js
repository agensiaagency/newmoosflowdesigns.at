import { supabase } from '@/lib/supabaseClient';

export const uploadPhotoToStorage = async (file, metadata) => {
  console.log('🔄 --- Starting Upload Process --- 🔄');
  
  if (!supabase) {
    const msg = 'Supabase client is not initialized.';
    console.error(`❌ ${msg}`);
    return { success: false, error: msg, type: 'init' };
  }

  console.log('📄 File details:', { 
    name: file.name, 
    type: file.type, 
    size: `${(file.size / 1024 / 1024).toFixed(2)} MB` 
  });

  try {
    console.log('🔄 Verifying session...');
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    console.log('🔐 Auth Token Check:');
    console.log('✅ Session exists:', !!session);
    console.log('✅ Access token present:', !!session?.access_token);
    
    if (sessionError) {
      console.error('❌ Session error:', sessionError);
      return { success: false, error: `Sitzungsfehler: ${sessionError.message}`, type: 'auth' };
    }

    if (!session || !session.access_token) {
      console.warn('❌ Upload blocked: No active authenticated session.');
      return { 
        success: false, 
        error: 'Fehlende Berechtigung: Sie müssen angemeldet sein.',
        type: 'auth'
      };
    }

    if (!file.type.startsWith('image/')) {
      console.warn('❌ Invalid file type:', file.type);
      return { success: false, error: 'Fehler: Nur Bilddateien erlaubt.', type: 'validation' };
    }
    if (file.size > 10 * 1024 * 1024) {
      console.warn('❌ File too large:', file.size);
      return { success: false, error: 'Fehler: Datei zu groß (max 10MB).', type: 'validation' };
    }

    const bucketName = 'gallery-images';
    const fileExt = file.name.split('.').pop();
    const filename = `img-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${metadata.category || 'galerie'}/${filename}`;

    console.log(`🔄 Uploading to bucket '${bucketName}' at path '${filePath}'...`);

    const { data: storageData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('❌ Storage upload error details:', uploadError);
      let errorMessage = `Upload fehlgeschlagen: ${uploadError.message}`;
      if (uploadError.message.includes('row-level security') || uploadError.statusCode === '403') {
        errorMessage = 'RLS Fehler (Storage): Keine Schreibberechtigung. Bitte RLS Policies prüfen.';
      }
      return { success: false, error: errorMessage, details: uploadError, type: 'upload' };
    }

    console.log('✅ Storage upload success. Path:', filePath);

    const { data: urlData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
    console.log('✅ Generated public URL:', urlData.publicUrl);

    console.log('🔄 Saving metadata to database...');
    
    let adminId = session.user?.id || 'System'; 

    const insertPayload = {
      url: urlData.publicUrl,
      filename: filename,
      category: metadata.category || 'galerie',
      visible: metadata.status === 'published',
      alt_text: metadata.title || 'Mooskunst',
      title: metadata.title || '',
      description: metadata.description || '',
      sort_order: 9999,
      admin_id: adminId,
      created_at: new Date().toISOString()
    };

    const { data: dbData, error: dbError } = await supabase
      .from('gallery_images')
      .insert(insertPayload)
      .select()
      .single();

    if (dbError) {
      console.error('❌ Database insert error details:', dbError);
      return { success: false, error: `Speichern fehlgeschlagen: ${dbError.message}`, details: dbError, type: 'database' };
    }
    
    console.log('✅ DB insert success:', dbData?.id);
    console.log('🎉 Upload process completed successfully!');
    return { success: true, data: dbData };
  } catch (err) {
    console.error('❌ Unexpected upload error:', err);
    return { success: false, error: `Ein unerwarteter Fehler ist aufgetreten: ${err.message}`, type: 'unknown' };
  }
};