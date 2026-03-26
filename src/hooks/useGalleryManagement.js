import { useState, useCallback, useRef } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { useToast } from '@/hooks/use-toast';

export const useGalleryManagement = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { toast } = useToast();
  const retryCount = useRef(0);

  const fetchAllImages = useCallback(async () => {
    const client = getSupabaseClient();
    
    if (!client) {
      if (retryCount.current < 10) {
        retryCount.current += 1;
        setTimeout(fetchAllImages, 100);
        return;
      }
      const msg = 'Supabase client is not initialized. Please verify your environment variables.';
      console.error(`❌ [useGalleryManagement] ${msg}`);
      setError(msg);
      return;
    }
    
    retryCount.current = 0;
    setLoading(true);
    try {
      const { data, error: fetchError } = await client
        .from('gallery_images')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      setImages(data || []);
      setError(null);
    } catch (err) {
      console.error('❌ [useGalleryManagement] Unexpected error fetching images:', err);
      setError(err.message || 'Fehler beim Laden der Bilder.');
      toast({ title: 'Fehler beim Laden', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const updateImageMetadata = async (id, updates) => {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const { error: updateError } = await client
        .from('gallery_images')
        .update(updates)
        .eq('id', id);

      if (updateError) throw updateError;
      
      setImages(prev => prev.map(img => img.id === id ? { ...img, ...updates } : img));
      toast({ title: 'Erfolgreich gespeichert', description: 'Bildinformationen wurden aktualisiert.' });
      return true;
    } catch (err) {
      console.error('❌ [useGalleryManagement] Unexpected error updating image:', err);
      toast({ title: 'Fehler beim Speichern', description: err.message || 'Bitte versuchen Sie es später erneut.', variant: 'destructive' });
      return false;
    }
  };

  const deleteImage = async (id, filename, category) => {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const filePath = `${category}/${filename}`;
      const { error: storageError } = await client.storage.from('gallery-images').remove([filePath]);
      
      if (storageError) {
        console.error('⚠️ [useGalleryManagement] Storage remove warning:', storageError.message);
      }

      const { error: deleteError } = await client
        .from('gallery_images')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      setImages(prev => prev.filter(img => img.id !== id));
      toast({ title: 'Gelöscht', description: 'Das Bild wurde erfolgreich gelöscht.' });
      return true;
    } catch (err) {
      console.error('❌ [useGalleryManagement] Unexpected error deleting image:', err);
      toast({ title: 'Fehler beim Löschen', description: err.message, variant: 'destructive' });
      return false;
    }
  };

  const updateSortOrder = async (reorderedImages) => {
    const client = getSupabaseClient();
    if (!client) return;
    setImages(reorderedImages); 
    try {
      const updates = reorderedImages.map((img, index) => ({
        id: img.id,
        url: img.url,
        filename: img.filename,
        category: img.category,
        sort_order: index
      }));

      const { error: upsertError } = await client
        .from('gallery_images')
        .upsert(updates, { onConflict: 'id' });

      if (upsertError) throw upsertError;
      
      toast({ title: 'Reihenfolge gespeichert' });
    } catch (err) {
      console.error('❌ [useGalleryManagement] Unexpected error updating sort order:', err);
      toast({ title: 'Fehler', description: 'Reihenfolge konnte nicht gespeichert werden.', variant: 'destructive' });
      fetchAllImages(); 
    }
  };

  const bulkUpdateCategory = async (imageIds, newCategory) => {
    const client = getSupabaseClient();
    if (!client) return;
    try {
      const { error: updateError } = await client
        .from('gallery_images')
        .update({ category: newCategory })
        .in('id', imageIds);

      if (updateError) throw updateError;
      
      setImages(prev => prev.map(img => imageIds.includes(img.id) ? { ...img, category: newCategory } : img));
      toast({ title: 'Erfolgreich', description: `${imageIds.length} Bilder aktualisiert.` });
    } catch (err) {
      console.error('❌ [useGalleryManagement] Unexpected bulk update error:', err);
      toast({ title: 'Fehler', description: err.message, variant: 'destructive' });
    }
  };

  const bulkUpdateVisibility = async (imageIds, visible) => {
    const client = getSupabaseClient();
    if (!client) return;
    try {
      const { error: updateError } = await client
        .from('gallery_images')
        .update({ visible })
        .in('id', imageIds);

      if (updateError) throw updateError;
      
      setImages(prev => prev.map(img => imageIds.includes(img.id) ? { ...img, visible } : img));
      toast({ title: 'Erfolgreich', description: `${imageIds.length} Bilder ${visible ? 'veröffentlicht' : 'versteckt'}.` });
    } catch (err) {
      console.error('❌ [useGalleryManagement] Unexpected bulk update error:', err);
      toast({ title: 'Fehler', description: err.message, variant: 'destructive' });
    }
  };

  const bulkDelete = async (imagesToDelete) => {
    const client = getSupabaseClient();
    if (!client) return false;
    try {
      const filePaths = imagesToDelete.map(img => `${img.category}/${img.filename}`);
      if (filePaths.length > 0) {
        const { error: storageError } = await client.storage.from('gallery-images').remove(filePaths);
        if (storageError) console.error('⚠️ [useGalleryManagement] Bulk storage remove warning:', storageError.message);
      }

      const ids = imagesToDelete.map(img => img.id);
      const { error: deleteError } = await client
        .from('gallery_images')
        .delete()
        .in('id', ids);

      if (deleteError) throw deleteError;

      setImages(prev => prev.filter(img => !ids.includes(img.id)));
      toast({ title: 'Erfolgreich', description: `${imagesToDelete.length} Bilder gelöscht.` });
      return true;
    } catch (err) {
      console.error('❌ [useGalleryManagement] Unexpected bulk delete error:', err);
      toast({ title: 'Fehler beim Löschen', description: err.message, variant: 'destructive' });
      return false;
    }
  };

  return {
    images,
    loading,
    error,
    fetchAllImages,
    updateImageMetadata,
    deleteImage,
    updateSortOrder,
    bulkUpdateCategory,
    bulkUpdateVisibility,
    bulkDelete
  };
};