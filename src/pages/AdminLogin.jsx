import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Leaf, Image as ImageIcon, Loader2 } from 'lucide-react';
import { checkRateLimit, recordFailedAttempt, clearAttempts } from '@/lib/rateLimiter';
import { logAdminAction } from '@/lib/adminLogger';
import { injectSecurityHeaders } from '@/lib/securityHeaders';
import { getSupabaseClient } from '@/lib/supabaseClient';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    injectSecurityHeaders();
    const rateLimitStatus = checkRateLimit();
    if (rateLimitStatus.locked) {
      setIsLocked(true);
      setError('Anmeldedaten ungültig (gesperrt - zu viele Versuche). Bitte warten Sie einige Minuten.'); 
    }
  }, []);

  const handleLogin = async () => {
    try {
      setError('');
      setIsLoading(true);

      console.log(`🔐 [Auth] Login attempt started for: ${email}`);
      console.log(`🔐 [Auth] Password length: ${password?.length || 0}`);

      const client = getSupabaseClient();
      if (!client) {
        console.error('❌ [Auth] Supabase client not available.');
        setError('Datenbankverbindung nicht verfügbar. Bitte prüfen Sie die Konfiguration.');
        setIsLoading(false);
        return;
      }

      const rateLimitStatus = checkRateLimit();
      if (rateLimitStatus.locked) {
        console.warn('⚠️ [Auth] Login blocked due to rate limiting.');
        setIsLocked(true);
        setError('Anmeldedaten ungültig (gesperrt - zu viele Versuche). Bitte warten Sie einige Minuten.');
        setIsLoading(false);
        return;
      }

      if (!email || !password) {
        console.warn('⚠️ [Auth] Missing email or password.');
        setError('E-Mail und Passwort sind erforderlich.');
        setIsLoading(false);
        return;
      }

      console.log('🔐 [Auth] Supabase client available, sending request...');
      
      const { data, error: signInError } = await client.auth.signInWithPassword({
        email: email,
        password: password,
      });

      console.log(`📨 [Auth] Response received. Error present: ${!!signInError}`);

      if (signInError) {
        recordFailedAttempt();
        console.error(`❌ [Auth] Error details: ${signInError.status} - ${signInError.message}`);
        
        const msg = signInError.message.toLowerCase();
        if (msg.includes('invalid login credentials')) {
          setError('Ungültige Anmeldedaten. Bitte überprüfen Sie E-Mail und Passwort.');
        } else if (msg.includes('email not confirmed')) {
          setError('E-Mail-Adresse nicht bestätigt. Bitte überprüfen Sie Ihr Postfach oder kontaktieren Sie den Administrator.');
        } else if (msg.includes('fetch') || msg.includes('network')) {
          setError('Netzwerkfehler. Bitte überprüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.');
        } else {
          setError(`Anmeldefehler: ${signInError.message}`);
        }
        
        setIsLoading(false);
        return;
      }

      console.log(`✅ [Auth] Successful login. User ID: ${data?.user?.id}, Email: ${data?.user?.email}`);
      clearAttempts();
      
      // Wait 500ms for session to be saved
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const { data: { session } } = await client.auth.getSession();
      
      if (session) {
        console.log('✅ [Auth] Session verified in storage.');
        
        // Save admin session to localStorage
        const sessionTimeout = parseInt(import.meta.env.VITE_SESSION_TIMEOUT || '1800000', 10);
        const expiresAt = new Date(Date.now() + sessionTimeout).toISOString();
        const adminSession = {
          token: session.access_token,
          username: email,
          expiresAt
        };
        localStorage.setItem('admin_session', JSON.stringify(adminSession));

        await logAdminAction('login_success', email);
        console.log('🔄 [Auth] Navigating to /mfd-studio/dashboard');
        navigate('/mfd-studio/dashboard', { replace: true });
      } else {
        console.error('❌ [Auth] Session not found after successful login response.');
        setError('Fehler beim Speichern der Sitzung. Bitte erneut versuchen.');
        setIsLoading(false);
      }
    } catch (err) {
      console.error(`❌ [Auth] Exception caught:`, err.stack);
      setError('Ein unerwarteter Fehler ist aufgetreten: ' + err.message);
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🔐 [Auth] Form submitted.');
    await handleLogin();
  };

  return (
    <>
      <Helmet>
        <title>Studio Login | Moos Flow Designs</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      
      <div className="min-h-screen bg-[var(--bg-secondary)] flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[hsl(var(--accent-green))]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[hsl(var(--accent-green))]/5 rounded-full blur-3xl pointer-events-none"></div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-md w-full bg-[var(--bg-primary)] p-8 md:p-10 rounded-3xl shadow-2xl border border-[var(--input-border)]/50 relative z-10"
        >
          <div className="text-center mb-8">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="w-20 h-20 bg-[var(--bg-secondary)] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-[var(--input-border)]"
            >
              <Leaf className="w-10 h-10 text-[hsl(var(--accent-green))]" />
            </motion.div>
            <h1 className="text-3xl font-serif font-bold text-[var(--text-primary)] mb-2">Moos Flow Design</h1>
            <p className="text-lg text-[hsl(var(--accent-green))] font-medium font-sans">Fotoverwaltung</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl text-sm text-center font-medium"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5 font-sans">E-Mail</label>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLocked || isLoading}
                className="w-full px-4 py-3 border border-[var(--input-border)] rounded-xl bg-[var(--input-bg)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--accent-green))] transition-all disabled:opacity-50"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5 font-sans">Passwort</label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLocked || isLoading}
                className="w-full px-4 py-3 border border-[var(--input-border)] rounded-xl bg-[var(--input-bg)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--accent-green))] transition-all disabled:opacity-50"
              />
            </div>
            <button
              type="submit"
              disabled={isLocked || isLoading}
              className="w-full bg-[hsl(var(--accent-green))] hover:bg-[hsl(var(--accent-green))]/90 text-white font-medium py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center space-x-2 mt-4 group"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Wird angemeldet...</span>
                </>
              ) : (
                <>
                  <span>Anmelden</span>
                  <ImageIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </>
  );
};

export default AdminLogin;