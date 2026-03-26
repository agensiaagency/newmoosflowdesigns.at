import React from 'react';
import { Helmet } from 'react-helmet';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useImpressumData } from '@/hooks/useImpressumData';
import { useSEOSettings } from '@/hooks/useSEOSettings';
import { Loader2 } from 'lucide-react';

const ImpressumPage = () => {
  const { data, loading } = useImpressumData();
  const { seoData } = useSEOSettings('impressum');

  return (
    <>
      <Helmet>
        <title>{seoData?.meta_title || 'Impressum | Moos Flow Designs - Salzburg'}</title>
        <meta 
          name="description" 
          content={seoData?.meta_description || 'Impressum und rechtliche Informationen von Moos Flow Designs, Salzburg.'} 
        />
        <meta name="robots" content="noindex" />
        <link rel="canonical" href="https://moosflowdesigns.at/impressum" />
        
        <meta property="og:title" content={seoData?.og_title || seoData?.meta_title || 'Impressum | Moos Flow Designs - Salzburg'} />
        <meta property="og:url" content="https://moosflowdesigns.at/impressum" />
        <meta property="og:locale" content="de_AT" />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
        <Header />
        
        <main className="flex-grow pt-32 pb-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6 font-serif">
              Impressum
            </h1>
            <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mb-12"></div>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--accent-green))]" />
              </div>
            ) : data ? (
              <div className="prose dark:prose-invert max-w-none font-sans text-[var(--text-secondary)] space-y-8">
                <section>
                  <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4">Angaben gemäß § 5 TMG / Impressumspflicht</h2>
                  <p className="mb-2"><strong>Firmenname:</strong> {data.company_name}</p>
                  <p className="mb-2"><strong>Rechtsform:</strong> {data.legal_form}</p>
                  <p className="mb-2"><strong>Inhaber/Geschäftsführer:</strong> {data.owner_name}</p>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Kontakt & Adresse</h2>
                  <p className="mb-1">{data.street}</p>
                  <p className="mb-1">{data.postal_code} {data.city}</p>
                  <p className="mb-4">{data.country}</p>
                  <p className="mb-1"><strong>E-Mail:</strong> <a href={`mailto:${data.email}`} className="text-[hsl(var(--accent-green))] hover:underline">{data.email}</a></p>
                  {data.phone && <p className="mb-1"><strong>Telefon:</strong> {data.phone}</p>}
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Registereinträge</h2>
                  {data.company_number && <p className="mb-2"><strong>Firmenbuchnummer:</strong> {data.company_number}</p>}
                  {data.uid_number && <p className="mb-2"><strong>UID-Nummer:</strong> {data.uid_number}</p>}
                  {!data.company_number && !data.uid_number && <p>Keine Registereinträge vorhanden.</p>}
                </section>
                
                <section className="pt-8 border-t border-[var(--input-border)] text-sm">
                  <h3 className="font-bold text-[var(--text-primary)] mb-2">Streitschlichtung</h3>
                  <p>
                    Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit: 
                    <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-[hsl(var(--accent-green))] hover:underline ml-1">
                      https://ec.europa.eu/consumers/odr
                    </a>.<br/>
                    Unsere E-Mail-Adresse finden Sie oben im Impressum. Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
                  </p>
                </section>
              </div>
            ) : (
              <div className="bg-[var(--bg-secondary)] p-8 rounded-2xl border border-[var(--input-border)] text-center">
                <p className="text-[var(--text-secondary)] font-medium">Impressum wird in Kürze aktualisiert.</p>
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default ImpressumPage;