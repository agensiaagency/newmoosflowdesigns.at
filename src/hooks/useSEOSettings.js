import { useState, useEffect, useCallback } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';

const SEO_DEFAULTS = {
  home: { meta_title: 'Moos Flow Designs - Handgefertigte Moosbilder & Mooswaende aus Salzburg', meta_description: 'Moosbilder & Mooswaende handgefertigt in Salzburg. Konserviertes Moos, pflegefrei und langlebig.', keywords: 'Moosbilder, Mooswaende, Salzburg' },
  impressum: { meta_title: 'Impressum | Moos Flow Designs', meta_description: 'Impressum und rechtliche Hinweise von Moos Flow Designs.', keywords: 'Impressum, Kontakt' },
  rentiermoos: { meta_title: 'Rentiermoos (Islandmoos) Bilder & Wände | Moos Flow Designs', meta_description: 'Entdecken Sie handgefertigte Kunstwerke aus echtem Rentiermoos. Flauschige Struktur, große Farbauswahl & 100% pflegefrei.', keywords: 'Rentiermoos, Islandmoos' },
  flachmoos: { meta_title: 'Flachmoos (Waldmoos) Bilder & Wände | Moos Flow Designs', meta_description: 'Flachmoos bringt ein dichtes, sattes Grün in Ihre Räume. Ideal als Basis oder puristische Mooswand.', keywords: 'Flachmoos, Waldmoos' },
  kugelmoos: { meta_title: 'Kugelmoos (Polstermoos) Bilder & Wände | Moos Flow Designs', meta_description: 'Kugelmoos (Polstermoos) für einzigartige 3D-Effekte. Hochwertige Moosbilder mit natürlicher Tiefenwirkung.', keywords: 'Kugelmoos, Polstermoos' },
  minikugelmoos: { meta_title: 'Mini-Kugelmoos Bilder & Wände | Moos Flow Designs', meta_description: 'Feines Mini-Kugelmoos für detailreiche Strukturen und zarte 3D-Landschaften.', keywords: 'Mini-Kugelmoos, Polstermoos klein' },
  provencemoos: { meta_title: 'Provence Moos Bilder & Wände | Moos Flow Designs', meta_description: 'Mediterranes Flair mit Provence Moos. Wilde, natürliche Struktur für individuelle Raumgestaltung.', keywords: 'Provence Moos, wildes Moos' },
  farnmoos: { meta_title: 'Farnmoos Bilder & Wände | Moos Flow Designs', meta_description: 'Farnmoos besticht durch seine farnähnliche, filigrane Textur. Ein besonderes Highlight für Naturliebhaber.', keywords: 'Farnmoos' },
  flechtenkugelmoos: { meta_title: 'Flechtenkugelmoos Bilder & Wände | Moos Flow Designs', meta_description: 'Einzigartiges Flechtenkugelmoos mit grau-grüner Färbung und faszinierender Struktur.', keywords: 'Flechtenkugelmoos, Flechten' }
};

export const useSEOSettings = (pageKey) => {
  const [seoData, setSeoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSEOData = useCallback(async () => {
    if (!pageKey) return;
    
    console.log(`📥 [SEO] Fetching SEO data for: ${pageKey}`);
    setLoading(true);
    setError(null);
    
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { data, error: fetchError } = await client
        .from('seo_settings')
        .select('*')
        .eq('page_key', pageKey)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (data) {
        console.log(`✅ [SEO] Found data for ${pageKey}`);
        setSeoData({
          ...SEO_DEFAULTS[pageKey],
          ...data
        });
      } else {
        console.log(`ℹ️ [SEO] No data found for ${pageKey}, using defaults`);
        setSeoData(SEO_DEFAULTS[pageKey] || {});
      }
    } catch (err) {
      console.error(`❌ [SEO] Error fetching SEO data:`, err);
      setError(err);
      setSeoData(SEO_DEFAULTS[pageKey] || {});
    } finally {
      setLoading(false);
    }
  }, [pageKey]);

  useEffect(() => {
    fetchSEOData();
  }, [fetchSEOData]);

  const updateSEOSettings = async (newSettings) => {
    if (!pageKey) return { success: false, error: 'No page key provided' };
    
    console.log(`📥 [SEO] Updating SEO data for: ${pageKey}`);
    
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error('Supabase client not initialized');

      const { error: upsertError } = await client
        .from('seo_settings')
        .upsert({ 
          page_key: pageKey, 
          ...newSettings 
        });

      if (upsertError) throw upsertError;

      console.log(`✅ [SEO] Successfully updated ${pageKey}`);
      setSeoData(prev => ({ ...prev, ...newSettings }));
      return { success: true };
    } catch (err) {
      console.error(`❌ [SEO] Error updating SEO data:`, err);
      return { success: false, error: err.message };
    }
  };

  return { seoData, loading, error, updateSEOSettings, refetch: fetchSEOData };
};