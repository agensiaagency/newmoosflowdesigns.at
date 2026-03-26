
import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, MapPin, Mail, Phone } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { usePageContent } from '@/hooks/usePageContent';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { settings } = useSiteSettings();
  const { content } = usePageContent('footer');

  const logoUrl = settings?.logo_url || "https://horizons-cdn.hostinger.com/3add0ce0-2a67-4ff0-a85e-412b1b6ceb1d/1d24512a885acdc074cfa49db5be9b9b.png";
  const locationText = settings?.location_text || "Salzburg, Österreich";
  const instagramHandle = settings?.instagram_handle || "@moosflowdesigns";
  const instagramUrl = settings?.instagram_url || "https://instagram.com/moosflowdesigns";
  const contactEmail = settings?.contact_email || "info@moosflowdesigns.at";
  const phone = settings?.phone || "+43 676 5904084";

  return (
    <footer className="bg-[#111] dark:bg-[#0a0a0a] text-white py-12 transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Brand */}
          <div className="space-y-6">
            <div className="mb-4">
              <img 
                src={logoUrl} 
                alt="Moos Flow Design" 
                className="h-[50px] lg:h-[60px] w-auto object-contain"
              />
            </div>
            <p className="text-[#c8c2ba] leading-relaxed font-sans max-w-xs whitespace-pre-line">
              {content?.footer_tagline || 'Handgefertigte Moosbilder und Designobjekte aus konserviertem Moos und Schwemmholz.'}
            </p>
          </div>

          {/* Location & Contact */}
          <div>
            <span className="block font-semibold text-lg mb-6 text-[#f5f0eb] font-sans">Kontakt & Standort</span>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 text-[#c8c2ba] font-sans">
                <MapPin className="w-5 h-5 text-[hsl(var(--accent-green))] flex-shrink-0 mt-1" />
                <div>
                  <p>{locationText}</p>
                  <p className="text-sm mt-1 text-[#8a8480]">Handgefertigt in Salzburg, Österreich</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 text-[#c8c2ba] font-sans">
                <Phone className="w-5 h-5 text-[hsl(var(--accent-green))] flex-shrink-0 mt-1" />
                <div>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-white transition-colors">{phone}</a>
                </div>
              </div>
              <div className="flex items-start space-x-3 text-[#c8c2ba] font-sans">
                <Mail className="w-5 h-5 text-[hsl(var(--accent-green))] flex-shrink-0 mt-1" />
                <div>
                  <a href={`mailto:${contactEmail}`} className="hover:text-white transition-colors">{contactEmail}</a>
                </div>
              </div>
            </div>
          </div>

          {/* Social & Legal */}
          <div>
            <span className="block font-semibold text-lg mb-6 text-[#f5f0eb] font-sans">Folgen Sie uns</span>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 text-[#c8c2ba] hover:text-[hsl(var(--accent-green))] transition-colors mb-6 font-sans group"
            >
              <Instagram className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>{instagramHandle}</span>
            </a>
            
            <div className="space-y-3 text-sm font-sans pt-2">
              <a href="#" className="block text-[#8a8480] hover:text-white transition-colors">
                Datenschutzerklärung
              </a>
              <Link to="/impressum" className="block text-[#8a8480] hover:text-white transition-colors">
                Impressum
              </Link>
              <a href="#" className="block text-[#8a8480] hover:text-white transition-colors">
                AGB
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/10 pt-8 text-center text-[#8a8480] text-sm font-sans">
          <p>
            {content?.footer_credit || `© ${currentYear} Moos Flow Designs. Alle Rechte vorbehalten.`}
          </p>
          <p className="mt-2">
            Handgefertigt mit Leidenschaft von Philip Rudinger
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
