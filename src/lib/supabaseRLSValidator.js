import { supabase, getAdminSessionToken } from './supabaseClient';

export const validateRLSConfiguration = async () => {
  console.log('--- Starting Comprehensive RLS Validation ---');
  
  const results = {
    session: { status: 'pending', message: '' },
    storageRead: { status: 'pending', message: '' },
    storageWrite: { status: 'pending', message: '' },
    databaseRead: { status: 'pending', message: '' },
    databaseWrite: { status: 'pending', message: '' },
    overall: false
  };

  try {
    // 1. Check Session
    const token = getAdminSessionToken();
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || (!token && !session)) {
      results.session = { status: 'error', message: 'No valid authenticated session found.' };
    } else {
      results.session = { status: 'success', message: 'Authenticated session is active.' };
    }

    // 2. Test Storage Read
    const { data: listData, error: listError } = await supabase.storage.from('gallery-images').list('', { limit: 1 });
    if (listError) {
      results.storageRead = { status: 'error', message: listError.message };
    } else {
      results.storageRead = { status: 'success', message: 'Storage public read allowed.' };
    }

    // 3. Test Storage Write (Upload & Delete)
    if (results.session.status === 'success') {
      // Create a 1x1 transparent PNG
      const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      const byteCharacters = window.atob(base64Png);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      
      const dummyFile = new File([byteArray], 'test-rls.png', { type: 'image/png' });
      const testPath = `rls-test/${Date.now()}-test-rls.png`;
      
      const { error: uploadError } = await supabase.storage.from('gallery-images').upload(testPath, dummyFile);
      
      if (uploadError) {
        results.storageWrite = { status: 'error', message: `Storage write failed: ${uploadError.message}` };
      } else {
        // Cleanup
        await supabase.storage.from('gallery-images').remove([testPath]);
        results.storageWrite = { status: 'success', message: 'Storage authenticated write allowed.' };
      }
    } else {
      results.storageWrite = { status: 'warning', message: 'Skipped (Requires Session)' };
    }

    // 4. Test Database Read
    const { error: dbReadError } = await supabase.from('gallery_images').select('id').limit(1);
    if (dbReadError) {
      results.databaseRead = { status: 'error', message: dbReadError.message };
    } else {
      results.databaseRead = { status: 'success', message: 'Database public read allowed.' };
    }

    // 5. Test Database Write
    if (results.session.status === 'success') {
      const testPayload = {
        url: 'https://example.com/test.jpg',
        filename: 'rls-validation-test.jpg',
        category: 'test',
        title: 'RLS Validation',
        admin_id: 'System',
        visible: false
      };

      const { data: insertData, error: dbWriteError } = await supabase
        .from('gallery_images')
        .insert(testPayload)
        .select()
        .single();

      if (dbWriteError) {
        results.databaseWrite = { status: 'error', message: `Database write failed: ${dbWriteError.message}` };
      } else if (insertData) {
        // Cleanup
        await supabase.from('gallery_images').delete().eq('id', insertData.id);
        results.databaseWrite = { status: 'success', message: 'Database authenticated write allowed.' };
      }
    } else {
      results.databaseWrite = { status: 'warning', message: 'Skipped (Requires Session)' };
    }

    // Calculate Overall
    results.overall = 
      results.session.status === 'success' &&
      results.storageRead.status === 'success' &&
      results.storageWrite.status === 'success' &&
      results.databaseRead.status === 'success' &&
      results.databaseWrite.status === 'success';

    console.log('RLS Validation Results:', results);
    return results;

  } catch (error) {
    console.error('Unexpected error during RLS validation:', error);
    return { ...results, overall: false };
  }
};