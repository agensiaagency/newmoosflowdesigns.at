import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './supabaseConfig';

let supabaseInstance = null;
let initializationAttempts = 0;
const MAX_ATTEMPTS = 50;

export const initializeSupabase = () => {
  if (supabaseInstance) return supabaseInstance;
  
  if (initializationAttempts >= MAX_ATTEMPTS) {
    console.error(`❌ [Supabase Init] Reached maximum initialization attempts (${MAX_ATTEMPTS}).`);
    return null;
  }
  
  initializationAttempts++;
  console.log(`🔄 [Supabase Init] Attempt ${initializationAttempts}/${MAX_ATTEMPTS}...`);
  
  const config = getSupabaseConfig();

  if (!config.isConfigured) {
    console.error('❌ [Supabase Init] FAILED: Missing or invalid Supabase credentials.');
    console.warn(`⚠️ [Supabase Init] URL present: ${!!config.url}, Key present: ${!!config.key}`);
    return null;
  }

  try {
    console.log(`✅ [Supabase Init] SUCCESS: Valid credentials found. URL: ${config.url}`);
    supabaseInstance = createClient(config.url, config.key, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: typeof window !== 'undefined' ? window.localStorage : undefined
      }
    });

    console.log('🔄 [Supabase Init] Testing Auth Session...');
    supabaseInstance.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('❌ [Supabase Init] Auth session test failed:', error.message);
      } else {
        console.log(`✅ [Supabase Init] Auth session test successful. Active session: ${!!data.session}`);
      }
    });

    return supabaseInstance;
  } catch (err) {
    console.error('❌ [Supabase Init] FAILED: Error creating client:', err);
    return null;
  }
};

export const getSupabaseClient = () => {
  if (supabaseInstance) return supabaseInstance;
  return initializeSupabase();
};

export const supabase = new Proxy({}, {
  get: (target, prop) => {
    const client = getSupabaseClient();
    
    if (client) {
      return typeof client[prop] === 'function' ? client[prop].bind(client) : client[prop];
    }

    const warnMissing = () => {
      console.warn(`⚠️ [Supabase Proxy] Attempted to access .${prop}() but client is not initialized.`);
    };

    if (prop === 'auth') {
      warnMissing();
      return {
        getSession: async () => ({ data: { session: null }, error: new Error('Supabase not initialized') }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        signInWithPassword: async () => ({ data: null, error: new Error('Supabase not initialized') }),
        signOut: async () => ({ error: null })
      };
    }
    
    if (prop === 'from') {
      warnMissing();
      return () => ({
        select: () => Promise.reject(new Error('Supabase not initialized')),
        insert: () => Promise.reject(new Error('Supabase not initialized')),
        update: () => Promise.reject(new Error('Supabase not initialized')),
        delete: () => Promise.reject(new Error('Supabase not initialized')),
        upsert: () => Promise.reject(new Error('Supabase not initialized'))
      });
    }
    
    if (prop === 'storage') {
      warnMissing();
      return {
        from: () => ({
          upload: () => Promise.reject(new Error('Supabase not initialized')),
          remove: () => Promise.reject(new Error('Supabase not initialized')),
          getPublicUrl: () => ({ data: { publicUrl: '' } })
        })
      };
    }

    return undefined;
  }
});

export default supabase;

export const getAdminSessionToken = () => {
  try {
    const sessionStr = window.localStorage.getItem('admin_session');
    if (!sessionStr) return null;
    const sessionData = JSON.parse(sessionStr);
    if (sessionData && sessionData.token && sessionData.expiresAt) {
      if (new Date(sessionData.expiresAt) > new Date()) {
        return sessionData.token;
      } else {
        window.localStorage.removeItem('admin_session');
      }
    }
    return null;
  } catch (error) {
    console.error('Failed to parse admin session:', error);
    return null;
  }
};