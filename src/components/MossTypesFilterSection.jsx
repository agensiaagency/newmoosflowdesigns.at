import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { ChevronDown, ZoomIn, Loader2, RefreshCw, ImageOff } from 'lucide-react';
import { mossData } from '../data/mossData';
import { useMossTypeImages } from '@/hooks/useMossTypeImages';
import ImageLightbox from './ImageLightbox';

const MossTypesFilterSection = () => {
  const [activeMossId, setActiveMossId] = useState(mossData[0].id);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  const activeMoss = mossData.find(m => m.id === activeMossId) || mossData[0];
  
  const { images: dynamicImages, loading, error, refetch } = useMossTypeImages(activeMoss.name, 20);

  const galleryImages = dynamicImages.length > 0 ? dynamicImages : [];

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <section id="moosarten" className="py-24 bg-[var(--bg-secondary)] border-y border-[var(--input-border)]/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6 font-serif">
            Unsere Moosarten
          </h2>
          <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mx-auto mb-6"></div>
          <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto font-sans">
            Entdecken Sie unser vielfältiges Sortiment an konservierten Moosen – handverlesen für Ihre individuellen Kunstwerke.
          </p>
        </motion.div>

        <div className="mb-12 relative z-20">
          <div className="md:hidden relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full bg-[var(--bg-primary)] border border-[var(--input-border)] text-[var(--text-primary)] font-medium py-4 px-6 rounded-xl flex justify-between items-center shadow-sm"
              aria-expanded={isDropdownOpen}
              aria-haspopup="listbox"
            >
              <span className="font-serif text-lg">{activeMoss.name}</span>
              <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-primary)] border border-[var(--input-border)] rounded-xl shadow-xl overflow-hidden max-h-80 overflow-y-auto"
                  role="listbox"
                >
                  {mossData.map((moss) => (
                    <button
                      key={moss.id}
                      role="option"
                      aria-selected={activeMossId === moss.id}
                      onClick={() => {
                        setActiveMossId(moss.id);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full text-left px-6 py-4 font-medium transition-colors font-sans border-b border-[var(--input-border)]/50 last:border-b-0 ${
                        activeMossId === moss.id
                          ? 'bg-[hsl(var(--accent-green))]/10 text-[hsl(var(--accent-green))]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {moss.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden md:flex flex-wrap justify-center gap-3" role="tablist">
            {mossData.map((moss) => (
              <button
                key={moss.id}
                role="tab"
                aria-selected={activeMossId === moss.id}
                onClick={() => setActiveMossId(moss.id)}
                className={`px-5 py-2.5 rounded-full font-medium transition-all duration-300 font-sans text-sm ${
                  activeMossId === moss.id
                    ? 'bg-[hsl(var(--accent-green))] text-white shadow-md'
                    : 'bg-[var(--bg-primary)] border border-[var(--input-border)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {moss.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[var(--bg-primary)] rounded-3xl p-6 md:p-10 shadow-sm border border-[var(--input-border)]/50">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMoss.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start"
              role="tabpanel"
            >
              <div className="relative rounded-2xl overflow-hidden h-[300px] md:h-[450px] shadow-inner bg-[var(--bg-secondary)] group">
                {activeMoss.heroImage ? (
                  <img
                    src={activeMoss.heroImage}
                    alt={`${activeMoss.name} - preserved moss texture`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                    Kein Bild verfügbar
                  </div>
                )}
              </div>

              <div className="flex flex-col h-full">
                <h3 className="text-3xl md:text-4xl font-bold text-[var(--text-primary)] mb-4 font-serif">
                  {activeMoss.name}
                </h3>
                
                <p className="text-lg font-medium text-[hsl(var(--accent-green))] mb-6 font-sans">
                  {activeMoss.shortDescription}
                </p>
                
                <div className="prose dark:prose-invert prose-p:text-[var(--text-secondary)] prose-p:font-sans prose-p:leading-relaxed mb-8">
                  <p>{activeMoss.description}</p>
                </div>

                <div className="mt-auto">
                  <h4 className="text-sm uppercase tracking-wider text-[var(--text-muted)] mb-4 font-sans font-semibold flex items-center justify-between">
                    <span className="flex items-center">
                       Beispiel-Galerie
                       {loading && <Loader2 className="w-4 h-4 ml-2 animate-spin text-[hsl(var(--accent-green))]" />}
                    </span>
                  </h4>
                  
                  {error ? (
                    <div className="p-4 bg-[var(--bg-secondary)] rounded-xl border border-red-500/20 text-center flex flex-col items-center">
                       <p className="text-sm text-red-500 mb-3">{error}</p>
                       <button onClick={refetch} className="flex items-center space-x-1 text-xs px-3 py-1.5 bg-[var(--bg-primary)] border border-[var(--input-border)] rounded hover:bg-[hsl(var(--accent-green))] hover:text-white transition-colors">
                          <RefreshCw className="w-3 h-3" /><span>Neu laden</span>
                       </button>
                    </div>
                  ) : loading && galleryImages.length === 0 ? (
                    <div className="flex gap-4 overflow-hidden opacity-50">
                       {[...Array(3)].map((_, i) => (
                         <div key={i} className={`w-32 h-32 md:w-40 md:h-40 rounded-xl bg-[var(--bg-secondary)] animate-pulse border border-[var(--input-border)]/30 flex items-center justify-center ${i === 2 ? 'hidden md:flex' : ''}`}>
                            <ImageOff className="w-6 h-6 text-[var(--text-muted)] opacity-30" />
                         </div>
                       ))}
                    </div>
                  ) : galleryImages.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {galleryImages.map((img, idx) => {
                        const altText = img.alt_text || `Mooskunst von Moos Flow Design Salzburg ${idx + 1}`;
                        return (
                          <div 
                            key={img.id} 
                            onClick={() => openLightbox(idx)}
                            onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') openLightbox(idx); }}
                            tabIndex={0}
                            role="button"
                            aria-label={`Bild vergrößern: ${altText}`}
                            className="aspect-square rounded-xl overflow-hidden shadow-sm border border-[var(--input-border)]/30 cursor-pointer group relative bg-[var(--bg-secondary)]"
                          >
                            <img
                              src={img.url}
                              alt={altText}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              loading="lazy"
                              onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                            />
                            <div className="hidden absolute inset-0 items-center justify-center">
                               <ImageOff className="w-6 h-6 text-[var(--text-muted)] opacity-50" />
                            </div>
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                              <ZoomIn className="w-5 h-5 text-white" aria-hidden="true" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                     <p className="text-sm text-[var(--text-muted)] italic py-4">Keine Beispielbilder für diese Moosart vorhanden.</p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        
        <ImageLightbox 
          isOpen={lightboxOpen} 
          images={galleryImages} 
          initialIndex={lightboxIndex} 
          onClose={() => setLightboxOpen(false)} 
        />

      </div>
    </section>
  );
};

export default MossTypesFilterSection;