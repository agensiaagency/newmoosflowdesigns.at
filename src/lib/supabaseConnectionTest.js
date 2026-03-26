import { getSupabaseClient } from './supabaseClient';
import { logSupabaseError } from './adminLogger';

export const testSupabaseConnection = async () => {
  console.log('🔄 [Connection Test] Testing Supabase connectivity...');
  
  const client = getSupabaseClient();
  if (!client) {
    console.error('❌ [Connection Test] Supabase client is not initialized.');
    return false;
  }

  try {
    // 1. Test Auth Connection
    const { error: authError } = await client.auth.getSession();
    if (authError) {
      console.warn('⚠️ [Connection Test] Auth session test had an issue:', authError.message);
    }

    // 2. Test Database Connection
    const { count, error: dbError } = await client
      .from('gallery_images')
      .select('*', { count: 'exact', head: true });

    if (dbError) {
      logSupabaseError('testSupabaseConnection (DB)', dbError);
      console.error('❌ [Connection Test] Database connection test failed:', dbError.message);
      return false;
    }

    console.log(`✅ [Connection Test] Successful. Found ${count || 0} items in gallery_images.`);
    return true;
  } catch (err) {
    console.error('❌ [Connection Test] Unexpected error during connection test:', err);
    return false;
  }
};