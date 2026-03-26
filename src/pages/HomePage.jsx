import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import AboutSection from '@/components/AboutSection';
import MossTypesFilterSection from '@/components/MossTypesFilterSection';
import PropertiesSection from '@/components/PropertiesSection';
import GallerySection from '@/components/GallerySection';
import FAQSection from '@/components/FAQSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import CookieBanner from '@/components/CookieBanner';
import { useSEOSettings } from '@/hooks/useSEOSettings';
import { supabase } from '@/lib/supabaseClient';

const HomePage = () => {
  const [galleryOgImage, setGalleryOgImage] = useState('https://horizons-cdn.hostinger.com/3add0ce0-2a67-4ff0-a85e-412b1b6ceb1d/1d24512a885acdc074cfa49db5be9b9b.png');
  const { seoData } = useSEOSettings('home');

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const { data, error } = await supabase
          .from('gallery_images')
          .select('url')
          .eq('visible', true)
          .order('sort_order', { ascending: true })
          .limit(1)
          .single();
          
        if (data && data.url && !error) {
          setGalleryOgImage(data.url);
        }
      } catch (err) {
        console.error("Error fetching OG image:", err);
      }
    };
    fetchImage();
  }, []);

  const currentOgImage = seoData?.og_image || galleryOgImage;

  const localBusinessData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Moos Flow Designs",
    "description": seoData?.meta_description || "Handgefertigte Moosbilder und Mooswaende aus nachhaltig konserviertem Moos.",
    "url": "https://moosflowdesigns.at",
    "image": currentOgImage,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Salzburg",
      "addressCountry": "AT"
    },
    "founder": {
      "@type": "Person",
      "name": "Philip Rudinger"
    },
    "sameAs": [
      "https://instagram.com/moosflowdesigns"
    ],
    "priceRange": "$$",
    "areaServed": ["Salzburg", "Oberösterreich", "Tirol", "Austria"],
    "knowsAbout": ["Moosbilder", "Mooswaende", "Konserviertes Moos", "Naturkunst"],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Services",
      "itemListElement": [
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Moosbilder" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Mooswände" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Schwemmholz-Designobjekte" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Individuelle Beratung" } }
      ]
    }
  };

  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Wie pflege ich mein Moosbild?",
        "acceptedAnswer": { "@type": "Answer", "text": "Konserviertes Moos ist absolut pflegefrei! Es benötigt kein Wasser, kein Licht und keinen Schnitt. Einfach abstauben genügt. Vermeiden Sie direkte Sonneneinstrahlung und hohe Luftfeuchtigkeit über 70%, um die Langlebigkeit zu gewährleisten." }
      },
      {
        "@type": "Question",
        "name": "Wie lange hält ein Moosbild?",
        "acceptedAnswer": { "@type": "Answer", "text": "Bei optimalen Bedingungen (Raumtemperatur, normale Luftfeuchtigkeit, keine direkte Sonneneinstrahlung) bleiben Moosbilder über viele Jahre hinweg in perfektem Zustand. Die natürliche Farbe und Struktur bleiben dauerhaft erhalten." }
      },
      {
        "@type": "Question",
        "name": "Wie lange dauert die Lieferung?",
        "acceptedAnswer": { "@type": "Answer", "text": "Da jedes Stück individuell handgefertigt wird, beträgt die Produktionszeit je nach Komplexität 2-4 Wochen. Großflächige Mooswände oder aufwendige Sonderanfertigungen können etwas länger dauern. Nach Fertigstellung erfolgt der Versand innerhalb von 2-3 Werktagen." }
      },
      {
        "@type": "Question",
        "name": "Sind individuelle Größen und Designs möglich?",
        "acceptedAnswer": { "@type": "Answer", "text": "Absolut! Ich fertige jedes Moosbild nach Ihren individuellen Wünschen an. Ob spezielle Größen, Farbkombinationen oder einzigartige Designs – gemeinsam entwickeln wir Ihr persönliches Moos-Kunstwerk. Kontaktieren Sie mich für ein unverbindliches Beratungsgespräch." }
      },
      {
        "@type": "Question",
        "name": "Wie werden die Preise kalkuliert?",
        "acceptedAnswer": { "@type": "Answer", "text": "Die Preise richten sich nach Größe, Komplexität und verwendeten Materialien. Faktoren sind: verwendete Moosarten, Rahmenmaterial, Größe der Arbeitsfläche und Designaufwand. Nach einem Beratungsgespräch erhalten Sie ein transparentes und faires Angebot ohne versteckte Kosten." }
      },
      {
        "@type": "Question",
        "name": "Sind Moosbilder für Allergiker geeignet?",
        "acceptedAnswer": { "@type": "Answer", "text": "Ja! Konserviertes Moos ist hypoallergen und gibt keine Pollen oder andere Allergene ab. Es ist ideal für Allergiker und Menschen mit empfindlichen Atemwegen geeignet. Zudem ist es antistatisch und staubabweisend." }
      },
      {
        "@type": "Question",
        "name": "Können Mooswaende auch in Büros installiert werden?",
        "acceptedAnswer": { "@type": "Answer", "text": "Definitiv! Mooswaende sind perfekt für Büroräume geeignet. Sie verbessern die Raumakustik, reduzieren Schall und schaffen eine angenehme, natürliche Atmosphäre. Zudem sind alle verwendeten Materialien brandschutzzertifiziert und erfüllen höchste Sicherheitsstandards." }
      }
    ]
  };

  return (
    <>
      <Helmet>
        <title>{seoData?.meta_title || 'Moosbilder & Mooswaende aus Salzburg | Moos Flow Designs'}</title>
        <meta 
          name="description" 
          content={seoData?.meta_description || 'Handgefertigte Moosbilder und Mooswaende aus nachhaltig konserviertem Moos. Pflegefrei, langlebig und einzigartig. Jetzt individuelles Moos-Kunstwerk anfragen.'} 
        />
        <meta 
          name="keywords" 
          content={seoData?.keywords || 'Moosbilder Salzburg, Mooswand kaufen, konserviertes Moos, Naturkunst Salzburg'} 
        />
        <link rel="canonical" href="https://moosflowdesigns.at" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:url" content="https://moosflowdesigns.at" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoData?.og_title || seoData?.meta_title || 'Moos Flow Designs - Wo Natur auf Handwerk trifft'} />
        <meta property="og:description" content={seoData?.og_description || seoData?.meta_description || 'Handgefertigte Moosbilder und Mooswaende aus nachhaltig konserviertem Moos. Pflegefrei, langlebig und einzigartig.'} />
        <meta property="og:image" content={currentOgImage} />
        <meta property="og:locale" content="de_AT" />
        <meta property="og:site_name" content="Moos Flow Designs" />

        {/* Twitter Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoData?.og_title || seoData?.meta_title || 'Moos Flow Designs - Wo Natur auf Handwerk trifft'} />
        <meta name="twitter:description" content={seoData?.og_description || seoData?.meta_description || 'Handgefertigte Moosbilder und Mooswaende aus nachhaltig konserviertem Moos.'} />
        <meta name="twitter:image" content={currentOgImage} />

        {/* Geo Tags */}
        <meta name="geo.region" content="AT-5" />
        <meta name="geo.placename" content="Salzburg" />
        <meta name="author" content="Philip Rudinger - Moos Flow Designs" />

        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(localBusinessData)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(faqData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-[var(--bg-primary)]">
        <Header />
        <main>
          <Hero />
          <AboutSection />
          <MossTypesFilterSection />
          <PropertiesSection />
          <GallerySection />
          <FAQSection />
          <ContactSection />
        </main>
        <Footer />
        <CookieBanner />
      </div>
    </>
  );
};

export default HomePage;