import { useState, useCallback, useEffect } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { getSupabaseConfig } from '@/lib/supabaseConfig';
import { logSupabaseError } from '@/lib/adminLogger';

export const useGalleryImages = (category = 'galerie', initialLimit = 12) => {
  const [images, setImages] = useState([]);
  const [allImages, setAllImages] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDatabaseError, setIsDatabaseError] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const checkIsDatabaseError = (err) => {
    const msg = err?.message?.toLowerCase() || '';
    return msg.includes('schema_migrations') || msg.includes('does not exist');
  };

  const fetchGalleryImages = useCallback(async (currentPage = 0, limit = initialLimit, append = false, retryCount = 0) => {
    const config = getSupabaseConfig();
    if (!config.isConfigured) {
      console.error('❌ [useGalleryImages] Supabase not configured');
      setError('Supabase not configured');
      setIsDatabaseError(false);
      setLoading(false);
      return;
    }

    const client = getSupabaseClient();
    
    if (!client) {
      if (retryCount < 3) {
        console.warn(`⏳ [useGalleryImages] Client null. Retrying in 500ms... (Attempt ${retryCount + 1}/3)`);
        setTimeout(() => fetchGalleryImages(currentPage, limit, append, retryCount + 1), 500);
        return;
      }
      const msg = 'Supabase client is not ready after 3 retries. Data cannot be loaded.';
      console.error(`❌ [useGalleryImages] ${msg}`);
      setError(msg);
      setIsDatabaseError(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setIsDatabaseError(false);
    try {
      const from = currentPage * limit;
      const to = from + limit - 1;

      if (currentPage === 0) {
        const { count, error: countError } = await client
          .from('gallery_images')
          .select('*', { count: 'exact', head: true })
          .eq('visible', true)
          .eq('category', category);
        
        if (countError) throw countError;
        setTotalCount(count || 0);
      }

      const { data, error: fetchError } = await client
        .from('gallery_images')
        .select('*')
        .eq('visible', true)
        .eq('category', category)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (fetchError) throw fetchError;

      if (data) {
        console.log(`✅ [useGalleryImages] Loaded ${data.length} images for category: ${category}`);
        setImages(prev => append ? [...prev, ...data] : data);
        setHasMore(data.length === limit);
      } else {
        setHasMore(false);
        if (!append) setImages([]);
      }
      setError(null);
    } catch (err) {
      console.error(`❌ [useGalleryImages] Fetch Error (${category}):`, err);
      logSupabaseError('fetchGalleryImages', err);
      const isDbErr = checkIsDatabaseError(err);
      setIsDatabaseError(isDbErr);
      setError(isDbErr ? 'Database schema error detected.' : 'Fehler beim Laden der Bilder. Bitte überprüfen Sie die Datenbankverbindung.');
      if (!append) setImages([]);
    } finally {
      setLoading(false);
    }
  }, [category, initialLimit]);

  const fetchAllGalleryImages = useCallback(async (retryCount = 0) => {
    const config = getSupabaseConfig();
    if (!config.isConfigured) return [];

    const client = getSupabaseClient();
    if (!client) {
      if (retryCount < 3) {
        setTimeout(() => fetchAllGalleryImages(retryCount + 1), 500);
      }
      return [];
    }
    
    try {
      const { data, error: fetchError } = await client
        .from('gallery_images')
        .select('*')
        .eq('visible', true)
        .eq('category', category)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      setAllImages(data || []);
      return data || [];
    } catch (err) {
      console.error(`❌ [useGalleryImages:fetchAll] Error (${category}):`, err);
      logSupabaseError('fetchAllGalleryImages', err);
      setAllImages([]);
      return [];
    }
  }, [category]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore && !error) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchGalleryImages(nextPage, initialLimit, true);
    }
  }, [loading, hasMore, error, page, fetchGalleryImages, initialLimit]);

  useEffect(() => {
    setPage(0);
    fetchGalleryImages(0, initialLimit, false);
    fetchAllGalleryImages();
  }, [fetchGalleryImages, fetchAllGalleryImages, initialLimit]);

  return { 
    images, 
    allImages,
    loading, 
    error,
    isDatabaseError,
    hasMore, 
    totalCount, 
    loadMore,
    refetch: () => { setPage(0); fetchGalleryImages(0, initialLimit, false); fetchAllGalleryImages(); }
  };
};