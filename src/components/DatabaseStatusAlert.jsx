import React, { useEffect, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { getSupabaseConfig } from '@/lib/supabaseConfig';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const DatabaseStatusAlert = ({ onClose }) => {
  const [status, setStatus] = useState('checking'); // 'checking', 'ok', 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [errorType, setErrorType] = useState(''); // 'schema' or 'network'

  useEffect(() => {
    const checkDb = async () => {
      try {
        const config = getSupabaseConfig();
        if (!config.isConfigured) {
          throw new Error('Supabase not configured');
        }

        const client = getSupabaseClient();
        if (!client) {
          throw new Error('Supabase client not initialized');
        }

        // Test connection by querying gallery_images
        const { error } = await client.from('gallery_images').select('id').limit(1);

        if (error) {
          throw error;
        }

        setStatus('ok');
      } catch (err) {
        console.error('🚨 [DatabaseStatusAlert] Error:', err);
        setStatus('error');
        
        const msg = err.message?.toLowerCase() || '';
        if (msg.includes('schema_migrations') || msg.includes('does not exist')) {
          setErrorType('schema');
          setErrorMessage('⚠️ Supabase database is not properly initialized. The schema_migrations table is missing. This usually means your Supabase project needs to be reset or reinitialized.');
        } else {
          setErrorType('network');
          setErrorMessage('⚠️ Cannot connect to Supabase. Check your internet connection and Supabase credentials.');
        }
      }
    };

    checkDb();
  }, []);

  if (status === 'checking') {
    return (
      <Alert className="bg-blue-50 border-blue-200 text-blue-800 m-4 relative">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        <AlertTitle className="text-blue-800 font-bold ml-2">Checking Database Connection</AlertTitle>
        <AlertDescription className="ml-2">
          Please wait while we verify your Supabase configuration...
        </AlertDescription>
      </Alert>
    );
  }

  if (status === 'ok') {
    return (
      <Alert className="bg-green-50 border-green-200 text-green-800 m-4 relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-green-600 hover:text-green-800">
          <X className="h-4 w-4" />
        </button>
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertTitle className="text-green-800 font-bold ml-2">Database Connected</AlertTitle>
        <AlertDescription className="ml-2">
          Successfully connected to Supabase database.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-800 m-4 relative">
      <button onClick={onClose} className="absolute right-4 top-4 text-red-600 hover:text-red-800">
        <X className="h-4 w-4" />
      </button>
      <AlertCircle className="h-4 w-4 text-red-600" />
      <AlertTitle className="text-red-800 font-bold ml-2">Database Connection Error</AlertTitle>
      <AlertDescription className="ml-2 mt-2 space-y-4">
        <p className="font-medium">{errorMessage}</p>
        
        <div className="bg-white/50 p-4 rounded-md text-sm">
          <p className="font-bold mb-2 text-red-900">Troubleshooting Steps:</p>
          <ol className="list-decimal pl-5 space-y-1 text-red-900">
            <li>Check your Supabase project status in the Supabase dashboard.</li>
            <li>Verify the database is running and accessible.</li>
            <li>Check if the required tables exist in your public schema.</li>
            <li>Run a test query in your Supabase SQL Editor.</li>
            <li>Refresh this page after applying any fixes.</li>
          </ol>
        </div>
      </AlertDescription>
    </Alert>
  );
};

export default DatabaseStatusAlert;