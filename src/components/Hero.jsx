
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { usePageContent } from '@/hooks/usePageContent';
import { getSupabaseClient } from '@/lib/supabaseClient';

const Hero = () => {
  const { content } = usePageContent('hero');
  const fallbackUrl = 'https://horizons-cdn.hostinger.com/3add0ce0-2a67-4ff0-a85e-412b1b6ceb1d/60526fc78c0a974c16e6f60ba9296fbd.png';
  const [heroImageUrl, setHeroImageUrl] = useState(fallbackUrl);

  useEffect(() => {
    const fetchHeroImage = async () => {
      try {
        const client = getSupabaseClient();
        if (!client) return;
        
        const { data, error } = await client
          .from('gallery_images')
          .select('url')
          .eq('visible', true)
          .order('sort_order', { ascending: true })
          .limit(8);

        if (error) {
          console.error("Error fetching hero image:", error);
          return;
        }

        if (data && data.length >= 8 && data[7]?.url) {
          setHeroImageUrl(data[7].url);
        } else if (data && data.length > 0) {
          // Fallback to the last available image if less than 8 exist
          setHeroImageUrl(data[data.length - 1].url);
        }
      } catch (err) {
        console.error("Failed to fetch hero image:", err);
      }
    };

    fetchHeroImage();
  }, []);

  const scrollToNext = () => {
    const element = document.querySelector('#handwerk');
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="home" className="relative h-screen w-full overflow-hidden">
      {/* 
        Single Image Display
        No background images used, purely reliant on the standard <img> element.
      */}
      <div className="absolute inset-0">
        <img 
          src={heroImageUrl} 
          alt="Atmospheric moss wall texture with lush green preserved moss creating natural art" 
          className="w-full h-full object-cover ken-burns" 
          loading="eager" 
        />
        <div className="absolute inset-0 bg-black/50 dark:bg-black/70 transition-colors duration-300 pointer-events-none"></div>
      </div>

      {/* Content Overlay */}
      <div className="relative h-full flex items-center justify-center px-4 z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 1, delay: 0.3 }} 
          className="text-center text-white max-w-4xl"
        >
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 1, delay: 0.5 }} 
            className="text-5xl md:text-7xl font-bold mb-6 leading-tight text-[#f5f0eb]"
          >
            {content?.hero_title || 'Moos Flow Design'}
          </motion.h1>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 1, delay: 0.7 }} 
            className="space-y-4"
          >
            <p className="text-2xl md:text-3xl font-light mb-2 text-[#e5e0db]">
              {content?.hero_subtitle || 'Form trifft Natur'}
            </p>
            <p className="text-lg md:text-xl font-light leading-relaxed max-w-3xl mx-auto text-[#d5d0cb] whitespace-pre-line">
              {content?.hero_description || 'Moosbilder und Designobjekte aus nachhaltig konserviertem Moos und Schwemmholz –\nHandgefertigt in Salzburg'}
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.button 
        onClick={scrollToNext} 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 1, delay: 1.2, repeat: Infinity, repeatType: 'reverse', repeatDelay: 0.5 }} 
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/80 hover:text-white transition-colors cursor-pointer z-20" 
        aria-label="Scroll to next section"
      >
        <ChevronDown className="w-10 h-10" />
      </motion.button>
    </section>
  );
};
export default Hero;
