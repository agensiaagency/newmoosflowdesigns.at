import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Cookie } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CookieBanner = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const cookieConsent = localStorage.getItem('cookieConsent');
    if (!cookieConsent) {
      // Show banner after a short delay for better UX
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookieConsent', 'declined');
    setShowBanner(false);
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6"
        >
          <div className="container mx-auto max-w-6xl">
            <div className="bg-[var(--bg-primary)] rounded-2xl shadow-2xl border border-[var(--input-border)] overflow-hidden">
              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center">
                      <Cookie className="w-6 h-6 text-[hsl(var(--accent-green))]" />
                    </div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)] font-serif">
                      Cookie-Einstellungen
                    </h3>
                  </div>
                  <button
                    onClick={handleDecline}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    aria-label="Close banner"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <p className="text-[var(--text-secondary)] leading-relaxed mb-6 font-sans">
                  Wir verwenden Cookies, um Ihre Erfahrung auf unserer Website zu verbessern. 
                  Diese Website verwendet nur technisch notwendige Cookies zur Gewährleistung der 
                  Grundfunktionen. Durch die weitere Nutzung stimmen Sie der Verwendung von Cookies zu. 
                  Weitere Informationen finden Sie in unserer{' '}
                  <a href="#" className="text-[hsl(var(--accent-green))] hover:underline font-medium">
                    Datenschutzerklärung
                  </a>.
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleAccept}
                    className="flex-1 bg-[hsl(var(--accent-green))] hover:opacity-90 text-white py-3 font-sans font-medium"
                  >
                    Akzeptieren
                  </Button>
                  <Button
                    onClick={handleDecline}
                    variant="outline"
                    className="flex-1 border-[var(--input-border)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] py-3 font-sans font-medium"
                  >
                    Ablehnen
                  </Button>
                </div>

                <p className="text-xs text-[var(--text-muted)] mt-4 text-center font-sans">
                  Diese Website ist DSGVO-konform und respektiert Ihre Privatsphäre.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;