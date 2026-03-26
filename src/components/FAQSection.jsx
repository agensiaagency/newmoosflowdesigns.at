import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const faqs = [
    {
      question: 'Wie pflege ich mein Moosbild?',
      answer: 'Konserviertes Moos ist absolut pflegefrei! Es benötigt kein Wasser, kein Licht und keinen Schnitt. Einfach abstauben genügt. Vermeiden Sie direkte Sonneneinstrahlung und hohe Luftfeuchtigkeit über 70%, um die Langlebigkeit zu gewährleisten.'
    },
    {
      question: 'Wie lange hält ein Moosbild?',
      answer: 'Bei optimalen Bedingungen (Raumtemperatur, normale Luftfeuchtigkeit, keine direkte Sonneneinstrahlung) bleiben Moosbilder über viele Jahre hinweg in perfektem Zustand. Die natürliche Farbe und Struktur bleiben dauerhaft erhalten.'
    },
    {
      question: 'Wie lange dauert die Lieferung?',
      answer: 'Da jedes Stück individuell handgefertigt wird, beträgt die Produktionszeit je nach Komplexität 2-4 Wochen. Großflächige Mooswände oder aufwendige Sonderanfertigungen können etwas länger dauern. Nach Fertigstellung erfolgt der Versand innerhalb von 2-3 Werktagen.'
    },
    {
      question: 'Sind individuelle Größen und Designs möglich?',
      answer: 'Absolut! Ich fertige jedes Moosbild nach Ihren individuellen Wünschen an. Ob spezielle Größen, Farbkombinationen oder einzigartige Designs – gemeinsam entwickeln wir Ihr persönliches Moos-Kunstwerk. Kontaktieren Sie mich für ein unverbindliches Beratungsgespräch.'
    },
    {
      question: 'Wie werden die Preise kalkuliert?',
      answer: 'Die Preise richten sich nach Größe, Komplexität und verwendeten Materialien. Faktoren sind: verwendete Moosarten, Rahmenmaterial, Größe der Arbeitsfläche und Designaufwand. Nach einem Beratungsgespräch erhalten Sie ein transparentes und faires Angebot ohne versteckte Kosten.'
    },
    {
      question: 'Sind Moosbilder für Allergiker geeignet?',
      answer: 'Ja! Konserviertes Moos ist hypoallergen und gibt keine Pollen oder andere Allergene ab. Es ist ideal für Allergiker und Menschen mit empfindlichen Atemwegen geeignet. Zudem ist es antistatisch und staubabweisend.'
    },
    {
      question: 'Können Mooswände auch in Büros installiert werden?',
      answer: 'Definitiv! Mooswände sind perfekt für Büroräume geeignet. Sie verbessern die Raumakustik, reduzieren Schall und schaffen eine angenehme, natürliche Atmosphäre. Zudem sind alle verwendeten Materialien brandschutzzertifiziert und erfüllen höchste Sicherheitsstandards.'
    },
    {
      question: 'Hat das Moos einen Geruch?',
      answer: 'Frisch geliefertes konserviertes Moos kann einen leichten, angenehmen Duft haben, der an Wald und Natur erinnert. Dieser dezente Geruch ist völlig natürlich und entsteht durch den schonenden Konservierungsprozess mit Glycerin und natürlichen Farbstoffen. Er verfliegt in der Regel innerhalb weniger Tage nach dem Aufhängen und ist keinesfalls unangenehm - viele unserer Kunden empfinden ihn sogar als beruhigend und wohltuend. Nach der kurzen Eingewöhnungsphase ist das Moosbild komplett geruchsneutral.'
    }
  ];

  return (
    <section id="faq" className="py-24 bg-[var(--bg-primary)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6">
            Häufig gestellte Fragen
          </h2>
          <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mx-auto mb-6"></div>
          <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
            Alle wichtigen Informationen rund um Moosbilder und individuelle Designs
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-[var(--bg-secondary)] rounded-lg shadow-sm border border-[var(--input-border)] overflow-hidden"
              >
                <AccordionTrigger className="px-6 py-5 text-left hover:no-underline hover:bg-[var(--bg-primary)] [&[data-state=open]]:bg-[hsl(var(--accent-green))]/5 transition-colors">
                  <span className="text-lg font-semibold text-[var(--text-primary)] pr-4 font-sans">
                    {faq.question}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-5 pt-2 text-[var(--text-secondary)] leading-relaxed font-sans">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center mt-12"
        >
          <p className="text-[var(--text-secondary)] mb-4">
            Weitere Fragen? Ich berate Sie gerne persönlich!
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
            className="inline-block px-6 py-3 bg-[hsl(var(--accent-green))] text-white font-medium rounded-lg hover:opacity-90 transition-opacity font-sans"
          >
            Jetzt Kontakt aufnehmen
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQSection;