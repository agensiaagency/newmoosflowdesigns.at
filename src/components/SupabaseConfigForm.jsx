import React, { useState, useEffect } from 'react';
import { setSupabaseConfig, clearSupabaseConfig, getSupabaseConfig } from '@/lib/supabaseConfig';

const SupabaseConfigForm = () => {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const config = getSupabaseConfig();
    if (config.isConfigured && config.source === 'localStorage') {
      setUrl(config.url || '');
      setKey(config.key || '');
      setIsConfigured(true);
    }
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    if (!url || !key) return;
    
    setSupabaseConfig(url, key);
    setSuccessMsg('Credentials saved successfully! Reloading...');
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  const handleClear = () => {
    clearSupabaseConfig();
    setUrl('');
    setKey('');
    setIsConfigured(false);
    setSuccessMsg('Credentials cleared! Reloading...');
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg border border-yellow-300">
        <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl mb-6 border border-yellow-200">
          <h2 className="font-bold text-lg mb-1 flex items-center gap-2">
            ⚠️ Supabase Configuration Missing
          </h2>
          <p className="text-sm">
            It looks like Supabase environment variables are missing. Please enter your project credentials below to continue.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Supabase Project URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent text-gray-900"
              placeholder="https://your-project.supabase.co"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Supabase Anon Key</label>
            <input
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent text-gray-900 font-mono text-sm"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              required
            />
          </div>

          {successMsg && (
            <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
              {successMsg}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Save Credentials
            </button>
            
            {isConfigured && (
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded-lg transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default SupabaseConfigForm;