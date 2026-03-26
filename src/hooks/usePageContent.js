import { useState, useEffect, useCallback } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';

const CONTENT_DEFAULTS = {
  hero_title: 'Moos Flow Designs',
  hero_subtitle: 'Handgefertigte Naturkunst aus Salzburg',
  about_text_1: 'Willkommen bei Moos Flow Designs.',
  about_text_2: 'Wir fertigen individuelle Moosbilder.',
  about_text_3: 'Jedes Stück ein Unikat.',
  contact_title: 'Kontaktieren Sie uns',
  contact_subtitle: 'Wir freuen uns auf Ihre Nachricht',
  contact_intro: 'Hinterlassen Sie uns eine Nachricht.',
  footer_tagline: 'Bringen Sie die Natur nach drinnen.',
  footer_credit: '© 2026 Moos Flow Designs'
};

export const usePageContent = (prefix = '') => {
  const [content, setContent] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContent = useCallback(async () => {
    console.log(`📥 [Content] Fetching content${prefix ? ` with prefix: ${prefix}` : ''}`);
    setLoading(true);
    setError(null);
    
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error('Supabase client not initialized');

      let query = client.from('page_content').select('*');
      if (prefix) {
        query = query.like('content_key', `${prefix}%`);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      const contentMap = { ...CONTENT_DEFAULTS };
      if (data) {
        data.forEach(item => {
          contentMap[item.content_key] = item.content_value;
        });
      }

      console.log(`✅ [Content] Fetched ${data?.length || 0} items`);
      setContent(contentMap);
    } catch (err) {
      console.error(`❌ [Content] Error fetching content:`, err);
      setError(err);
      setContent({ ...CONTENT_DEFAULTS });
    } finally {
      setLoading(false);
    }
  }, [prefix]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const updateContent = async (key, value) => {
    console.log(`📥 [Content] Updating key: ${key}`);
    
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { error: upsertError } = await client
        .from('page_content')
        .upsert({ content_key: key, content_value: value });

      if (upsertError) throw upsertError;

      console.log(`✅ [Content] Successfully updated ${key}`);
      setContent(prev => ({ ...prev, [key]: value }));
      return { success: true };
    } catch (err) {
      console.error(`❌ [Content] Error updating content:`, err);
      return { success: false, error: err.message };
    }
  };

  return { content, loading, error, updateContent, refetch: fetchContent };
};