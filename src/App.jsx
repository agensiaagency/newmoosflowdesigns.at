import React, { useEffect, useState } from 'react';
import { Route, Routes, BrowserRouter as Router, Navigate } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import ImpressumPage from './pages/ImpressumPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import SupabaseConfigForm from './components/SupabaseConfigForm';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/ThemeContext';
import { testSupabaseConnection } from '@/lib/supabaseConnectionTest';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { getSupabaseConfig } from '@/lib/supabaseConfig';

function App() {
  const [dbStatus, setDbStatus] = useState('checking');
  const [supabaseReady, setSupabaseReady] = useState(false);
  const [configMissing, setConfigMissing] = useState(false);

  useEffect(() => {
    console.log('🚀 --- App Initialization Diagnostics --- 🚀');
    
    let attempts = 0;
    const MAX_RETRIES = 20;
    const RETRY_INTERVAL = 200; // ms
    
    const initSupa = () => {
      const config = getSupabaseConfig();
      if (!config.isConfigured) {
        console.warn('⚠️ [App Init] Config missing. Rendering config form.');
        setConfigMissing(true);
        return;
      }

      const client = getSupabaseClient();
      if (client) {
        console.log(`✅ [App Init] Supabase initialized successfully on attempt ${attempts + 1}`);
        setSupabaseReady(true);
        setConfigMissing(false);
        runChecks(client);
      } else if (attempts < MAX_RETRIES) {
        attempts++;
        console.log(`⏳ [App Init] Waiting for Supabase client... (Attempt ${attempts}/${MAX_RETRIES})`);
        setTimeout(initSupa, RETRY_INTERVAL);
      } else {
        console.error('❌ [App Init] CRITICAL FAILURE: Could not initialize Supabase after retries.');
        setDbStatus('failed');
      }
    };
    
    const runChecks = async (client) => {
      try {
        const success = await testSupabaseConnection();
        setDbStatus(success ? 'connected' : 'failed');
        if (!success) {
          console.warn('⚠️ [App Init] App started but Supabase connection test failed. Database features will be unavailable.');
        } else {
          console.log('✅ [App Init] App connected to Supabase successfully via test query.');
        }
      } catch (err) {
        console.error('[App Init] Connection test threw an error:', err);
        setDbStatus('failed');
      }

      if (client && typeof client.auth?.onAuthStateChange === 'function') {
        const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
          console.log('🔄 Global Auth Event:', event);
          console.log('👤 User Email:', session?.user?.email || 'None');
        });

        return () => {
          if (subscription && typeof subscription.unsubscribe === 'function') {
             subscription.unsubscribe();
          }
        };
      }
    };

    initSupa();
  }, []);

  useEffect(() => {
    const fetchAndSetFavicon = async () => {
      if (!supabaseReady) return;
      try {
        const client = getSupabaseClient();
        if (!client) return;
        
        const { data, error } = await client
          .from('site_settings')
          .select('favicon_url, logo_url')
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          const iconUrl = data.favicon_url || data.logo_url;
          if (iconUrl) {
            let link = document.querySelector("link[rel~='icon']");
            if (!link) {
              link = document.createElement('link');
              link.rel = 'icon';
              document.head.appendChild(link);
            }
            link.href = iconUrl;
            
            let appleLink = document.querySelector("link[rel~='apple-touch-icon']");
            if (!appleLink) {
              appleLink = document.createElement('link');
              appleLink.rel = 'apple-touch-icon';
              document.head.appendChild(appleLink);
            }
            appleLink.href = iconUrl;
          }
        }
      } catch (err) {
        // Silently fail as favicon is non-critical
        console.log("Favicon fetch skipped or failed.");
      }
    };

    fetchAndSetFavicon();
  }, [supabaseReady]);

  // Add fixEmail function
  useEffect(() => {
    const fixEmail = async () => {
      if (!supabaseReady) return;
      try {
        const client = getSupabaseClient();
        if (!client) return;

        const { data, error } = await client
          .from('site_settings')
          .select('id, contact_email')
          .eq('contact_email', 'info@moosflowdesign.at');

        if (error) throw error;

        if (data && data.length > 0) {
          for (const row of data) {
            const { error: updateError } = await client
              .from('site_settings')
              .update({ contact_email: 'info@moosflowdesigns.at' })
              .eq('id', row.id);
            if (updateError) {
              console.error('❌ [App] Failed to update email for row', row.id, updateError);
            } else {
              console.log('✅ [App] Successfully updated site_settings email to info@moosflowdesigns.at');
            }
          }
        }
      } catch (err) {
        console.error('❌ [App] Error running fixEmail query:', err.message);
      }
    };
    fixEmail();
  }, [supabaseReady]);

  if (configMissing) {
    return <SupabaseConfigForm />;
  }

  return (
    <ThemeProvider>
      <Router>
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/impressum" element={<ImpressumPage />} />
          
          <Route path="/admin" element={<Navigate to="/" replace />} />

          {/* Admin Routes */}
          <Route path="/mfd-studio" element={<AdminLogin />} />
          <Route path="/mfd-studio/dashboard" element={<ProtectedRoute />}>
            <Route index element={<AdminDashboard />} />
          </Route>
          
          {/* Catch all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </Router>
    </ThemeProvider>
  );
}

export default App;