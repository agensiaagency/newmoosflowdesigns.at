import { supabase } from '@/lib/supabaseClient';
import { getAdminSessionToken } from '@/lib/supabaseClient';

export const uploadPhoto = async (file, category = 'galerie') => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    console.log('🔐 Auth Token Check [uploadPhoto]:');
    console.log('Session exists:', !!session);
    console.log('Access token:', session?.access_token ? 'EXISTS' : 'NULL ❌');
    
    if (!session?.access_token) {
      throw new Error('User not authenticated - no access token');
    }

    if (!file.type.startsWith('image/')) {
      return { success: false, error: 'Fehler beim Hochladen: Nur Bilder sind erlaubt.' };
    }
    if (file.size > 10 * 1024 * 1024) {
      return { success: false, error: 'Fehler beim Hochladen: Datei zu groß (Max 10MB).' };
    }

    const fileExt = file.name.split('.').pop();
    const filename = `mfd-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${category}/${filename}`;

    const { error: uploadError } = await supabase.storage
      .from('gallery-images')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Storage error:', uploadError);
      return { success: false, error: 'Fehler beim Speichern: Bitte versuchen Sie es später erneut.' };
    }

    const { data: urlData } = supabase.storage
      .from('gallery-images')
      .getPublicUrl(filePath);

    let adminId = session.user?.id || 'unknown';
    
    const { data, error: dbError } = await supabase
      .from('gallery_images')
      .insert({
        url: urlData.publicUrl,
        filename: filename,
        category: category,
        visible: true,
        alt_text: 'Mooskunst',
        sort_order: 9999,
        admin_id: adminId
      })
      .select()
      .single();

    if (dbError) {
      console.error('DB Insert error:', dbError);
      return { success: false, error: 'Fehler beim Speichern in der Datenbank.' };
    }

    return { success: true, data };
  } catch (err) {
    console.error('Upload error:', err);
    return { success: false, error: 'Ein unerwarteter Fehler ist aufgetreten.' };
  }
};