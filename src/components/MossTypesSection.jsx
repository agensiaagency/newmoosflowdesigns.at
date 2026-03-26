import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { mossData } from '../data/mossData';

const MossTypesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  // Show only first 4 moss types as preview (which will now only draw from the 7 defined ones)
  const previewMossTypes = mossData.slice(0, 4);

  return (
    <section id="moosarten" className="py-24 bg-[var(--bg-secondary)] border-y border-[var(--input-border)]/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6">
            Moosarten
          </h2>
          <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mx-auto mb-6"></div>
          <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
            Entdecken Sie die Vielfalt unserer konservierten Moosarten – jede mit ihrem eigenen Charakter und faszinierenden Einsatzmöglichkeiten.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {previewMossTypes.map((moss, index) => (
            <motion.div
              key={moss.id}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Link 
                to={`/moosarten/${moss.id}`}
                className="block h-full bg-[var(--bg-primary)] rounded-2xl overflow-hidden shadow-sm dark:shadow-none dark:border dark:border-[var(--input-border)] hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 group"
              >
                <div className="relative overflow-hidden h-56">
                  <img
                    src={moss.heroImage}
                    alt={`${moss.name} - preserved moss from Moos Flow Designs`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2 group-hover:text-[hsl(var(--accent-green))] transition-colors font-serif">
                    {moss.name}
                  </h3>
                  <p className="text-[var(--text-secondary)] leading-relaxed text-sm font-sans line-clamp-2">
                    {moss.shortDescription}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center"
        >
          <Link
            to="/moosarten"
            className="inline-flex items-center px-8 py-4 bg-[hsl(var(--accent-green))] text-white font-medium rounded-lg hover:opacity-90 transition-opacity shadow-md hover:shadow-lg font-sans"
          >
            Alle Moosarten entdecken
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default MossTypesSection;