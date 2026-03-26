import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabaseConfig } from '@/lib/supabaseConfig';
import { getSupabaseClient } from '@/lib/supabaseClient';

export const useAdminSession = () => {
  const [sessionState, setSessionState] = useState({
    isLoggedIn: false,
    username: null,
    sessionToken: null,
    loading: true
  });
  
  const navigate = useNavigate();

  const validateSession = useCallback(async (retryCount = 0) => {
    try {
      const config = getSupabaseConfig();
      if (!config.isConfigured) {
        console.error('❌ [useAdminSession] Supabase not configured.');
        setSessionState({ isLoggedIn: false, username: null, sessionToken: null, loading: false });
        return false;
      }

      const client = getSupabaseClient();
      if (!client) {
        if (retryCount < 5) {
           console.log(`⏳ [useAdminSession] Waiting for client (Attempt ${retryCount + 1}/5)...`);
           setTimeout(() => validateSession(retryCount + 1), 500);
           return;
        }
        setSessionState({ isLoggedIn: false, username: null, sessionToken: null, loading: false });
        return false;
      }

      const sessionStr = localStorage.getItem('admin_session');
      if (!sessionStr) {
        setSessionState({ isLoggedIn: false, username: null, sessionToken: null, loading: false });
        return false;
      }

      const sessionData = JSON.parse(sessionStr);
      
      if (!sessionData || !sessionData.token || !sessionData.expiresAt) {
        setSessionState({ isLoggedIn: false, username: null, sessionToken: null, loading: false });
        return false;
      }

      if (new Date(sessionData.expiresAt) < new Date()) {
        localStorage.removeItem('admin_session');
        setSessionState({ isLoggedIn: false, username: null, sessionToken: null, loading: false });
        return false;
      }

      // Check auth from supabase
      const { data: { session }, error } = await client.auth.getSession();
      if (error || !session) {
         setSessionState({ isLoggedIn: false, username: null, sessionToken: null, loading: false });
         return false;
      }

      setSessionState({
        isLoggedIn: true,
        username: sessionData.username || session.user?.email || 'admin',
        sessionToken: sessionData.token,
        loading: false
      });
      return true;
    } catch (error) {
      console.error('Session validation error:', error);
      setSessionState({ isLoggedIn: false, username: null, sessionToken: null, loading: false });
      return false;
    }
  }, []);

  useEffect(() => {
    validateSession();
    const interval = setInterval(() => validateSession(0), 60 * 1000); // Re-validate every minute
    return () => clearInterval(interval);
  }, [validateSession]);

  const logout = useCallback(async () => {
    try {
      localStorage.removeItem('admin_session');
      const client = getSupabaseClient();
      if (client) {
        await client.auth.signOut();
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setSessionState({ isLoggedIn: false, username: null, sessionToken: null, loading: false });
      navigate('/mfd-studio');
    }
  }, [navigate]);

  return { ...sessionState, logout, validateSession };
};