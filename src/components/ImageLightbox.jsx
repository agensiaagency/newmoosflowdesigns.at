import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';

const ImageLightbox = ({ isOpen, images, initialIndex = 0, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
      setImageError(false);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, initialIndex]);

  const handleNext = useCallback((e) => {
    if (e) e.stopPropagation();
    setImageError(false);
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrev = useCallback((e) => {
    if (e) e.stopPropagation();
    setImageError(false);
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    let timeoutId;
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (e.key === 'ArrowRight') handleNext();
        if (e.key === 'ArrowLeft') handlePrev();
        if (e.key === 'Escape') onClose();
      }, 50);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timeoutId);
    };
  }, [isOpen, handleNext, handlePrev, onClose]);

  if (!isOpen || !images || images.length === 0) return null;

  const currentImage = images[currentIndex];
  const nextIndex = (currentIndex + 1) % images.length;
  const prevIndex = (currentIndex - 1 + images.length) % images.length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] bg-black/98 flex flex-col items-center justify-center backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Bildergallerie"
        >
          <div className="hidden">
             {images[nextIndex]?.url && <img src={images[nextIndex].url} alt="preload next" />}
             {images[prevIndex]?.url && <img src={images[prevIndex].url} alt="preload prev" />}
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            className="absolute top-4 right-4 z-[110] bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-colors backdrop-blur-md"
            aria-label="Schließen"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-[110] bg-white/10 hover:bg-white/20 text-white rounded-full p-4 transition-colors hidden md:flex backdrop-blur-md"
                aria-label="Vorheriges Bild"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-[110] bg-white/10 hover:bg-white/20 text-white rounded-full p-4 transition-colors hidden md:flex backdrop-blur-md"
                aria-label="Nächstes Bild"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative flex flex-col items-center justify-center w-full h-full p-4 md:p-12 outline-none"
              onClick={handleNext}
              tabIndex={-1}
            >
              {imageError ? (
                <div className="flex flex-col items-center justify-center text-white/50 space-y-4 max-w-full max-h-[85vh] p-12 bg-white/5 rounded-2xl">
                  <ImageOff className="w-16 h-16" />
                  <p>Bild konnte nicht geladen werden</p>
                </div>
              ) : (
                <img
                  src={currentImage?.url}
                  alt={currentImage?.alt_text || `Mooskunst von Moos Flow Design Salzburg ${currentIndex + 1}`}
                  className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                  onClick={(e) => e.stopPropagation()} 
                  loading="lazy"
                  onError={() => {
                    console.error('Failed to load image:', currentImage?.url);
                    setImageError(true);
                  }}
                />
              )}
              
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/70 text-sm font-sans tracking-widest bg-black/40 px-4 py-2 rounded-full backdrop-blur-md pointer-events-none">
                {currentIndex + 1} / {images.length}
              </div>
              
              <div className="flex md:hidden space-x-8 mt-6 absolute bottom-16">
                <button 
                  onClick={(e) => { e.stopPropagation(); handlePrev(e); }} 
                  className="p-4 bg-white/10 rounded-full text-white backdrop-blur-md"
                  aria-label="Vorheriges Bild"
                >
                  <ChevronLeft />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleNext(e); }} 
                  className="p-4 bg-white/10 rounded-full text-white backdrop-blur-md"
                  aria-label="Nächstes Bild"
                >
                  <ChevronRight />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ImageLightbox;