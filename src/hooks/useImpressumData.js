import { useState, useCallback, useEffect, useRef } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';

export const useImpressumData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const retryCount = useRef(0);

  const fetchImpressumData = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) {
      if (retryCount.current < 10) {
        retryCount.current += 1;
        setTimeout(fetchImpressumData, 100);
        return null;
      }
      const msg = 'Supabase client is not initialized. Please verify your environment variables.';
      console.error(`❌ [useImpressumData] ${msg}`);
      setError(msg);
      setLoading(false);
      return null;
    }
    
    retryCount.current = 0;
    setLoading(true);
    try {
      const { data: result, error: fetchError } = await client
        .from('impressum_data')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (fetchError) throw fetchError;
      
      setData(result || null);
      setError(null);
      return result;
    } catch (err) {
      console.error('❌ [useImpressumData] Unexpected error:', err);
      setError(err.message || 'Fehler beim Laden der Impressum-Daten.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateImpressumData = async (newData) => {
    const client = getSupabaseClient();
    if (!client) {
      console.error('❌ [useImpressumData] Cannot update: Supabase client not initialized.');
      return { success: false, error: 'Client not initialized' };
    }
    
    try {
      if (data?.id) {
        const { error: updateError } = await client
          .from('impressum_data')
          .update({ ...newData, updated_at: new Date().toISOString() })
          .eq('id', data.id);
        
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await client
          .from('impressum_data')
          .insert([{ ...newData }]);
        
        if (insertError) throw insertError;
      }
      
      await fetchImpressumData();
      return { success: true };
    } catch (err) {
      console.error('❌ [useImpressumData] Unexpected update error:', err);
      return { success: false, error: err.message || 'Speichern fehlgeschlagen.' };
    }
  };

  useEffect(() => {
    fetchImpressumData();
  }, [fetchImpressumData]);

  return { data, loading, error, fetchImpressumData, updateImpressumData };
};