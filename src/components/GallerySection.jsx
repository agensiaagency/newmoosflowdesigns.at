import React, { useState, useRef, useEffect } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { ZoomIn, Loader2, RefreshCw, ImageOff } from 'lucide-react';
import { useGalleryImages } from '@/hooks/useGalleryImages';
import ImageLightbox from './ImageLightbox';

const GallerySection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  
  const [isMobile, setIsMobile] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize(); 
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const initialLimit = isMobile ? 6 : 12;
  const { images, allImages, loading, error, hasMore, totalCount, loadMore, refetch } = useGalleryImages('galerie', initialLimit);

  const openLightbox = (imageIndex) => {
    const clickedImageId = images[imageIndex]?.id;
    const allIndex = allImages.findIndex(img => img.id === clickedImageId);
    
    setLightboxIndex(allIndex !== -1 ? allIndex : imageIndex);
    setLightboxOpen(true);
  };

  return (
    <section id="galerie" className="py-24 bg-[var(--bg-secondary)] border-y border-[var(--input-border)]/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6 font-serif">
            Galerie
          </h2>
          <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mx-auto mb-6"></div>
          <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto mb-8 font-sans">
            Lassen Sie sich von unseren handgefertigten Moos-Kunstwerken inspirieren
          </p>
        </motion.div>

        {error ? (
          <div className="flex flex-col items-center justify-center py-16 bg-[var(--bg-primary)] rounded-3xl border border-[var(--input-border)]/50">
            <p className="text-red-500 mb-4 font-medium" role="alert">{error}</p>
            <button 
              onClick={refetch}
              className="flex items-center space-x-2 px-6 py-2 bg-[var(--bg-secondary)] hover:bg-[hsl(var(--accent-green))] hover:text-white border border-[var(--input-border)] rounded-full transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Erneut versuchen</span>
            </button>
          </div>
        ) : loading && images.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[...Array(initialLimit)].map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-[var(--bg-primary)] border border-[var(--input-border)]/20 animate-pulse flex items-center justify-center">
                <ImageOff className="w-8 h-8 text-[var(--text-muted)] opacity-20" />
              </div>
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-20 bg-[var(--bg-primary)] rounded-3xl border border-[var(--input-border)]/50">
             <ImageOff className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4 opacity-50" />
             <p className="text-[var(--text-muted)] font-medium">Noch keine Bilder in dieser Galerie vorhanden.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              <AnimatePresence mode="popLayout">
                {images.map((item, index) => {
                  const altText = item.alt_text || `Mooskunst von Moos Flow Designs Salzburg ${index + 1}`;
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.4, delay: (index % initialLimit) * 0.05 }}
                      className="group cursor-pointer aspect-square rounded-2xl overflow-hidden shadow-sm dark:shadow-none dark:border dark:border-[var(--input-border)] bg-[var(--bg-primary)] relative"
                      onClick={() => openLightbox(index)}
                      onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') openLightbox(index); }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Bild vergrößern: ${altText}`}
                    >
                      <img
                        src={item.url}
                        alt={altText}
                        className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                        onError={(e) => { e.target.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmMDRiIi8+PC9zdmc+'; }}
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                          <ZoomIn className="w-6 h-6 text-white" aria-hidden="true" />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            
            {hasMore && images.length > 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-16 text-center flex flex-col items-center"
              >
                <p className="text-sm text-[var(--text-muted)] mb-4 font-sans">
                  Zeige {images.length} von {totalCount} Bildern
                </p>
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="px-8 py-3 bg-[var(--bg-primary)] border border-[var(--input-border)] text-[var(--text-primary)] rounded-full font-medium hover:bg-[hsl(var(--accent-green))] hover:text-white hover:border-[hsl(var(--accent-green))] transition-all duration-300 shadow-sm flex items-center justify-center min-w-[200px]"
                  aria-busy={loading}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Mehr Arbeiten anzeigen"
                  )}
                </button>
              </motion.div>
            )}
          </>
        )}

        <ImageLightbox 
          isOpen={lightboxOpen} 
          images={allImages.length > 0 ? allImages : images} 
          initialIndex={lightboxIndex} 
          onClose={() => setLightboxOpen(false)} 
        />
      </div>
    </section>
  );
};

export default GallerySection;