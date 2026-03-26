import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowLeft, Leaf, Ruler, Droplets, EarOff as AudioLines } from 'lucide-react';
import { mossData } from '../data/mossData';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useSEOSettings } from '@/hooks/useSEOSettings';

const MossTypeDetail = () => {
  const { mossType } = useParams();
  const navigate = useNavigate();
  
  const currentMossIndex = mossData.findIndex(m => m.id === mossType);
  const moss = mossData[currentMossIndex];
  
  const { seoData } = useSEOSettings(moss?.id || '');

  useEffect(() => {
    if (!moss) {
      navigate('/moosarten');
    }
  }, [moss, navigate]);

  if (!moss) return null;

  const pageUrl = `https://moosflowdesigns.at/moosarten/${moss.id}`;
  const currentOgImage = seoData?.og_image || moss.heroImage;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": `${moss.name} Wandbild`,
    "description": seoData?.meta_description || moss.shortDescription,
    "image": currentOgImage,
    "brand": {
      "@type": "Brand",
      "name": "Moos Flow Designs"
    },
    "manufacturer": {
      "@type": "Organization",
      "name": "Moos Flow Designs"
    },
    "material": `Konserviertes ${moss.name}`,
    "countryOfOrigin": "Austria"
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Startseite",
        "item": "https://moosflowdesigns.at/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Moosarten",
        "item": "https://moosflowdesigns.at/moosarten"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": moss.name,
        "item": pageUrl
      }
    ]
  };

  return (
    <>
      <Helmet>
        <title>{seoData?.meta_title || `${moss.name} Wandbilder | Moos Flow Designs`}</title>
        <meta name="description" content={seoData?.meta_description || moss.shortDescription} />
        {seoData?.keywords && <meta name="keywords" content={seoData.keywords} />}
        
        <link rel="canonical" href={pageUrl} />
        
        <meta property="og:title" content={seoData?.og_title || seoData?.meta_title || `${moss.name} Wandbilder | Moos Flow Designs`} />
        <meta property="og:description" content={seoData?.og_description || seoData?.meta_description || moss.shortDescription} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={currentOgImage} />
        <meta property="og:locale" content="de_AT" />
        <meta property="og:site_name" content="Moos Flow Designs" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoData?.og_title || seoData?.meta_title || `${moss.name} Wandbilder | Moos Flow Designs`} />
        <meta name="twitter:description" content={seoData?.og_description || seoData?.meta_description || moss.shortDescription} />
        <meta name="twitter:image" content={currentOgImage} />

        <script type="application/ld+json">
          {JSON.stringify(productSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col">
        <Header />
        
        <main className="flex-grow">
          {/* Hero Section */}
          <section className="relative h-[60vh] min-h-[400px] w-full flex items-end pb-16 pt-32">
            <div className="absolute inset-0 z-0">
              <img 
                src={moss.heroImage} 
                alt={`${moss.name} Detail Texture - preserved moss`} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
            </div>
            
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              {/* Breadcrumbs over hero */}
              <nav className="flex mb-6 text-sm font-sans text-white/70" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-2">
                  <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                  <li><ChevronRight className="w-4 h-4" /></li>
                  <li><Link to="/moosarten" className="hover:text-white transition-colors">Moosarten</Link></li>
                  <li><ChevronRight className="w-4 h-4" /></li>
                  <li><span className="text-white font-medium" aria-current="page">{moss.name}</span></li>
                </ol>
              </nav>

              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-5xl md:text-7xl font-bold text-white font-serif mb-4"
              >
                {moss.name}
              </motion.h1>
            </div>
          </section>

          {/* Content Section */}
          <section className="py-16 md:py-24">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
                
                {/* Main Text */}
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="lg:col-span-8"
                >
                  <Link 
                    to="/moosarten" 
                    className="inline-flex items-center text-[hsl(var(--accent-green))] font-medium hover:opacity-80 transition-opacity mb-8 font-sans"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Zurück zur Übersicht
                  </Link>

                  <h2 className="text-3xl font-serif font-bold text-[var(--text-primary)] mb-6">
                    Über {moss.name}
                  </h2>
                  <div className="prose prose-lg dark:prose-invert prose-p:text-[var(--text-secondary)] prose-p:font-sans prose-p:leading-loose max-w-none">
                    {moss.description.split('\n\n').map((paragraph, idx) => (
                      <p key={idx} className="mb-6">{paragraph}</p>
                    ))}
                  </div>

                  {/* Gallery Grid */}
                  <div className="mt-16">
                    <h3 className="text-2xl font-serif font-bold text-[var(--text-primary)] mb-8">
                      Galerie
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {moss.galleryImages.map((img, idx) => (
                        <div key={idx} className="relative h-64 rounded-xl overflow-hidden shadow-sm dark:border dark:border-[var(--input-border)] group">
                          <img 
                            src={img} 
                            alt={`${moss.name} gallery image ${idx + 1}`} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            loading="lazy"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Sidebar Characteristics */}
                <motion.div 
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="lg:col-span-4"
                >
                  <div className="bg-[var(--bg-secondary)] rounded-2xl p-8 sticky top-32 border border-[var(--input-border)]/50 shadow-sm">
                    <h3 className="text-2xl font-serif font-bold text-[var(--text-primary)] mb-6 border-b border-[var(--input-border)] pb-4">
                      Eigenschaften
                    </h3>
                    
                    <ul className="space-y-6">
                      <li className="flex items-start space-x-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center text-[hsl(var(--accent-green))]">
                          <Leaf className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm text-[var(--text-muted)] font-sans">Herkunft</p>
                          <p className="font-medium text-[var(--text-primary)] font-sans">{moss.characteristics.origin}</p>
                        </div>
                      </li>
                      
                      <li className="flex items-start space-x-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center text-[hsl(var(--accent-green))]">
                          <Ruler className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm text-[var(--text-muted)] font-sans">Aufbauhöhe</p>
                          <p className="font-medium text-[var(--text-primary)] font-sans">{moss.characteristics.height}</p>
                        </div>
                      </li>
                      
                      <li className="flex items-start space-x-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center text-[hsl(var(--accent-green))]">
                          <AudioLines className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm text-[var(--text-muted)] font-sans">Akustikwirkung</p>
                          <p className="font-medium text-[var(--text-primary)] font-sans">{moss.characteristics.acoustic}</p>
                        </div>
                      </li>
                      
                      <li className="flex items-start space-x-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center text-[hsl(var(--accent-green))]">
                          <Droplets className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm text-[var(--text-muted)] font-sans">Pflegeaufwand</p>
                          <p className="font-medium text-[var(--text-primary)] font-sans">{moss.characteristics.maintenance}</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                </motion.div>

              </div>
            </div>
          </section>

          {/* Navigation to other moss types */}
          <section className="py-16 bg-[var(--bg-secondary)] border-t border-[var(--input-border)]/50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <h3 className="text-2xl font-serif font-bold text-[var(--text-primary)] mb-8 text-center">
                Weitere Moosarten entdecken
              </h3>
              <div className="flex flex-wrap justify-center gap-3">
                {mossData.map((m) => (
                  <Link
                    key={m.id}
                    to={`/moosarten/${m.id}`}
                    className={`px-5 py-2 rounded-full text-sm font-medium font-sans transition-all duration-300 border ${
                      m.id === moss.id 
                        ? 'bg-[hsl(var(--accent-green))] text-white border-[hsl(var(--accent-green))] shadow-md' 
                        : 'bg-[var(--bg-primary)] border-[var(--input-border)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {m.name}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default MossTypeDetail;