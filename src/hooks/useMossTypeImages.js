import { useState, useEffect, useCallback } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { getSupabaseConfig } from '@/lib/supabaseConfig';
import { logSupabaseError } from '@/lib/adminLogger';

export const useMossTypeImages = (categoryName, limit = 12) => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDatabaseError, setIsDatabaseError] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const checkIsDatabaseError = (err) => {
    const msg = err?.message?.toLowerCase() || '';
    return msg.includes('schema_migrations') || msg.includes('does not exist');
  };

  const fetchMossTypeImages = useCallback(async (currentCategory, currentLimit, currentPage, append = false, retryCount = 0) => {
    const config = getSupabaseConfig();
    if (!config.isConfigured) {
      console.error('❌ [useMossTypeImages] Supabase not configured');
      setError('Supabase not configured');
      setIsDatabaseError(false);
      setLoading(false);
      return;
    }

    const client = getSupabaseClient();
    
    if (!client) {
      if (retryCount < 3) {
        console.warn(`⏳ [useMossTypeImages] Client null. Retrying in 500ms... (Attempt ${retryCount + 1}/3)`);
        setTimeout(() => fetchMossTypeImages(currentCategory, currentLimit, currentPage, append, retryCount + 1), 500);
        return;
      }
      const msg = 'Supabase client is not ready. Unable to fetch moss type images.';
      console.error(`❌ [useMossTypeImages] ${msg}`);
      setError(msg);
      setIsDatabaseError(false);
      setLoading(false);
      return;
    }

    if (!currentCategory) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setIsDatabaseError(false);
    try {
      const from = currentPage * currentLimit;
      const to = from + currentLimit - 1;

      const { data, error: fetchError } = await client
        .from('gallery_images')
        .select('*')
        .eq('visible', true)
        .eq('category', currentCategory)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (fetchError) throw fetchError;

      if (data) {
        console.log(`✅ [useMossTypeImages] Successfully loaded ${data.length} images for ${currentCategory}`);
        setImages(prev => append ? [...prev, ...data] : data);
        setHasMore(data.length === currentLimit);
      } else {
        setHasMore(false);
        if (!append) setImages([]);
      }
      setError(null);
    } catch (err) {
      console.error(`❌ [useMossTypeImages] Fetch error (${currentCategory}):`, err);
      logSupabaseError(`fetchMossTypeImages-${currentCategory}`, err);
      const isDbErr = checkIsDatabaseError(err);
      setIsDatabaseError(isDbErr);
      setError(isDbErr ? 'Database schema error detected.' : 'Fehler beim Laden der Bilder.');
      if (!append) setImages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(() => {
    if (!loading && hasMore && !error) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMossTypeImages(categoryName, limit, nextPage, true);
    }
  }, [loading, hasMore, error, page, categoryName, limit, fetchMossTypeImages]);

  const refetch = useCallback(() => {
    setPage(0);
    fetchMossTypeImages(categoryName, limit, 0, false);
  }, [categoryName, limit, fetchMossTypeImages]);

  useEffect(() => {
    let isMounted = true;
    if (categoryName) {
      setPage(0);
      fetchMossTypeImages(categoryName, limit, 0, false).then(() => {
        if (!isMounted) return;
      });
    }
    return () => { isMounted = false; };
  }, [categoryName, limit, fetchMossTypeImages]);

  return { images, loading, error, isDatabaseError, hasMore, loadMore, refetch };
};