import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { TreePine, Mountain, Flower2, MessageCircle } from 'lucide-react';
import { usePageContent } from '@/hooks/usePageContent';

const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const { content } = usePageContent('about');

  const services = [
    {
      icon: TreePine,
      title: 'Moosbilder',
      description: 'Einzigartige Wandkunst aus konserviertem Moos in verschiedenen Texturen und Farben'
    },
    {
      icon: Mountain,
      title: 'Mooswände',
      description: 'Großflächige Mooswände für beeindruckende Raumgestaltung'
    },
    {
      icon: Flower2,
      title: 'Schwemmholz-Objekte',
      description: 'Naturverbundene Designobjekte aus Schwemmholz und Moos'
    },
    {
      icon: MessageCircle,
      title: 'Beratung',
      description: 'Persönliche Beratung für individuelle Projekte und Firmenaufträge'
    }
  ];

  return (
    <section id="handwerk" className="py-24 bg-[var(--bg-primary)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6">
            {content?.about_title || 'Das Handwerk'}
          </h2>
          <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mx-auto mb-8"></div>
          
          <div className="space-y-6 text-lg text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
            <p>
              {content?.about_text_1 || 'Willkommen bei Moos Flow Designs – wo Handwerkskunst auf natürliche Schönheit trifft. Mein Name ist Philip Rudinger, und ich gestalte einzigartige Moosbilder und Designobjekte im Herzen von Salzburg.'}
            </p>
            
            <p>
              {content?.about_text_2 || 'Jedes meiner Werke ist ein Unikat, handgefertigt mit Liebe zum Detail und einem tiefen Verständnis für die natürliche Ästhetik von konserviertem Moos und Schwemmholz. Die Verbindung von organischen Materialien mit modernem Design schafft zeitlose Kunstwerke, die jedem Raum Leben einhauchen.'}
            </p>
            
            <p>
              {content?.about_text_3 || 'Von kleinen Moosbildern bis hin zu großflächigen Mooswänden – ich begleite Sie von der ersten Idee bis zur finalen Installation. Ob für private Wohnräume, Geschäftsräume oder individuelle Firmenaufträge: Jedes Projekt wird mit höchster Sorgfalt und handwerklicher Präzision umgesetzt.'}
            </p>
          </div>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-20">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="text-center group"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[hsl(var(--accent-green))]/10 group-hover:bg-[hsl(var(--accent-green))]/20 transition-colors mb-4">
                <service.icon className="w-8 h-8 text-[hsl(var(--accent-green))]" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">{service.title}</h3>
              <p className="text-[var(--text-secondary)] leading-relaxed">{service.description}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-center mt-16"
        >
          <p className="text-lg text-[var(--text-secondary)] mb-6">
            {content?.about_cta_intro || 'Bereit für Ihr individuelles Moos-Kunstwerk?'}
          </p>
          <a
            href="#kontakt"
            onClick={(e) => {
              e.preventDefault();
              const element = document.querySelector('#kontakt');
              if (element) {
                const offset = 80;
                const elementPosition = element.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - offset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
              }
            }}
            className="inline-block px-8 py-3 bg-[hsl(var(--accent-green))] text-white font-medium rounded-lg hover:opacity-90 transition-opacity shadow-lg hover:shadow-xl font-sans"
          >
            {content?.about_cta || 'Projekt besprechen'}
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;