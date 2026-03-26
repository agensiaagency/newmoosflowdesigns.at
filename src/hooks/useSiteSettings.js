
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';

const DEFAULT_SETTINGS = {
  contact_email: 'info@moosflowdesigns.at',
  phone: '+43 676 5904084',
  instagram_handle: '@moosflowdesigns',
  instagram_url: 'https://instagram.com/moosflowdesigns',
  location_text: 'Salzburg, Österreich',
  logo_url: '',
  favicon_url: ''
};

export const useSiteSettings = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSettings = useCallback(async () => {
    try {
      console.log('📥 [SiteSettings] fetching...');
      setLoading(true);
      
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (data) {
        console.log('✅ [SiteSettings] loaded.');
        setSettings(data);
      } else {
        console.log('ℹ :root [SiteSettings] defaults applied.');
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (err) {
      console.error('❌ [SiteSettings] errors:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = async (newSettings) => {
    try {
      console.log('📥 [SiteSettings] updating...');
      const { data: existing } = await supabase.from('site_settings').select('id').limit(1).maybeSingle();
      
      const payload = { ...settings, ...newSettings };
      
      if (existing?.id) {
        const { error } = await supabase
          .from('site_settings')
          .update(payload)
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('site_settings')
          .insert([payload]);
        if (error) throw error;
      }
      
      setSettings(payload);
      console.log('✅ [SiteSettings] updated successfully.');
      return { success: true };
    } catch (err) {
      console.error('❌ [SiteSettings] update error:', err.message);
      return { success: false, error: err.message };
    }
  };

  return { settings, loading, error, updateSettings, refetch: fetchSettings };
};
