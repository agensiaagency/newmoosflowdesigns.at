export const getSupabaseConfig = () => {
  console.log('🔍 [Supabase Config] Resolving credentials...');
  
  let url = null;
  let key = null;
  let source = null;

  // 1. Vite Environment Variables (Highest Priority)
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY && 
        !import.meta.env.VITE_SUPABASE_URL.includes('placeholder')) {
      url = import.meta.env.VITE_SUPABASE_URL;
      key = import.meta.env.VITE_SUPABASE_ANON_KEY;
      source = 'import.meta.env';
      console.log('✅ [Supabase Config] Credentials loaded from import.meta.env (Highest Priority)');
    }
  }

  // 2. Window Globals (Fallback)
  if (!url && typeof window !== 'undefined') {
    if (window.__SUPABASE_URL__ && (window.__SUPABASE_ANON_KEY__ || window.__SUPABASE_KEY__)) {
      url = window.__SUPABASE_URL__;
      key = window.__SUPABASE_ANON_KEY__ || window.__SUPABASE_KEY__;
      source = 'window.global';
      console.log('✅ [Supabase Config] Credentials loaded from window globals (Fallback)');
    }
  }

  // 3. LocalStorage Fallback (Last Resort)
  if (!url && typeof window !== 'undefined' && window.localStorage) {
    const storedUrl = window.localStorage.getItem('MOCK_SUPABASE_URL');
    const storedKey = window.localStorage.getItem('MOCK_SUPABASE_KEY');
    if (storedUrl && storedKey) {
      url = storedUrl;
      key = storedKey;
      source = 'localStorage';
      console.log('✅ [Supabase Config] Credentials loaded from localStorage (Last Resort)');
    }
  }

  const isConfigured = !!(url && key);

  if (!isConfigured) {
    console.warn('⚠️ [Supabase Config] No valid credentials found across any source.');
  }

  return { url, key, isConfigured };
};

export const setSupabaseConfig = (url, key) => {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem('MOCK_SUPABASE_URL', url);
    window.localStorage.setItem('MOCK_SUPABASE_KEY', key);
    console.log('💾 [Supabase Config] Credentials saved to localStorage');
  }
};

export const clearSupabaseConfig = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem('MOCK_SUPABASE_URL');
    window.localStorage.removeItem('MOCK_SUPABASE_KEY');
    console.log('🗑️ [Supabase Config] Credentials removed from localStorage');
  }
};