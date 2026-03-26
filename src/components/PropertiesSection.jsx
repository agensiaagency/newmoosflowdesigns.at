import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ShieldCheck, Leaf, Droplets, CloudRain, EarOff as AudioLines, Feather, Infinity } from 'lucide-react';

const PropertiesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const properties = [
    {
      icon: ShieldCheck,
      title: 'Brandschutzzertifiziert',
      description: 'Erfüllt höchste Sicherheitsstandards für den Einsatz in Wohn- und Geschäftsräumen'
    },
    {
      icon: Leaf,
      title: 'Natürliches Produkt',
      description: '100% echtes Moos, schonend konserviert für dauerhafte natürliche Schönheit'
    },
    {
      icon: Droplets,
      title: 'Pflegefrei',
      description: 'Kein Gießen, kein Schneiden – zeitlose Schönheit ohne Aufwand'
    },
    {
      icon: CloudRain,
      title: 'Gut für das Raumklima',
      description: 'Natürliche Feuchtigkeitsregulierung für ein angenehmes Wohnklima'
    },
    {
      icon: AudioLines,
      title: 'Reduziert Schall',
      description: 'Verbessert die Raumakustik durch natürliche Schalldämpfung'
    },
    {
      icon: Feather,
      title: 'Antistatisch & staubabweisend',
      description: 'Bleibt sauber und frisch dank natürlicher antistatischer Eigenschaften'
    },
    {
      icon: Infinity,
      title: 'Langlebig',
      description: 'Behält seine Farbe und Form über viele Jahre hinweg bei'
    }
  ];

  return (
    <section className="py-24 bg-[var(--bg-primary)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-[var(--text-primary)]">
            Eigenschaften von konserviertem Moos
          </h2>
          <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mx-auto mb-6"></div>
          <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
            Natürlich, nachhaltig und pflegeleicht – die perfekte Wahl für moderne Raumgestaltung
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {properties.map((property, index) => (
            <motion.div
              key={property.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-[var(--bg-secondary)] rounded-2xl p-6 transition-all duration-300 border border-[var(--input-border)] hover:border-[hsl(var(--accent-green))] group shadow-sm hover:shadow-md dark:shadow-none"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[hsl(var(--accent-green))]/10 group-hover:bg-[hsl(var(--accent-green))]/20 transition-colors mb-4">
                <property.icon className="w-7 h-7 text-[hsl(var(--accent-green))]" />
              </div>
              
              <h3 className="text-xl font-semibold mb-3 text-[var(--text-primary)] group-hover:text-[hsl(var(--accent-green))] transition-colors">
                {property.title}
              </h3>
              
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {property.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PropertiesSection;