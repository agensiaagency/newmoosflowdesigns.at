import { getSupabaseClient } from './supabaseClient';

export const logAdminAction = async (action, username = 'admin') => {
  const client = getSupabaseClient();
  if (!client) {
    console.warn('⚠️ [Admin Logger] Cannot log admin action: Supabase client not initialized.');
    return;
  }

  try {
    let ip_address = 'unknown';
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      const data = await res.json();
      ip_address = data.ip;
    } catch (e) {
      console.warn("Could not fetch IP for logging");
    }

    const { error } = await client.from('admin_logs').insert([
      {
        action,
        username,
        ip_address,
        timestamp: new Date().toISOString()
      }
    ]);

    if (error) throw error;
  } catch (error) {
    console.error('❌ [Admin Logger] Failed to log admin action:', error.message);
  }
};

export const logSupabaseError = (context, error) => {
  console.error(`🚨 Supabase Error [${context}]:`, {
    message: error?.message || 'Unknown error',
    code: error?.code,
    details: error?.details,
    hint: error?.hint,
    status: error?.status
  });
};