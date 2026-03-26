
import React, { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Mail, MapPin, Instagram, Send, Loader2, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { usePageContent } from '@/hooks/usePageContent';

const ContactSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const { toast } = useToast();
  const { settings } = useSiteSettings();
  const { content } = usePageContent('contact');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    projectDescription: '',
    privacyAccepted: false
  });

  const locationText = settings?.location_text || "Salzburg, Österreich";
  const instagramHandle = settings?.instagram_handle || "@moosflowdesigns";
  const instagramUrl = settings?.instagram_url || "https://instagram.com/moosflowdesigns";
  const contactEmail = settings?.contact_email || "info@moosflowdesigns.at";
  const phone = settings?.phone || "+43 676 5904084";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.privacyAccepted) {
      toast({
        title: "Datenschutz erforderlich",
        description: "Bitte akzeptieren Sie die Datenschutzerklärung.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const client = getSupabaseClient();
      if (!client) {
        throw new Error("Keine Verbindung zur Datenbank möglich.");
      }

      const { error } = await client
        .from('contact_messages')
        .insert([{
          name: formData.name,
          email: formData.email,
          project_description: formData.projectDescription,
          message: formData.message,
          is_read: false
        }]);

      if (error) {
        throw error;
      }

      toast({
        title: "Nachricht gesendet!",
        description: "Vielen Dank für Ihre Nachricht. Ich melde mich zeitnah bei Ihnen."
      });

      setFormData({
        name: '',
        email: '',
        message: '',
        projectDescription: '',
        privacyAccepted: false
      });
    } catch (err) {
      console.error("Fehler beim Senden der Nachricht:", err);
      toast({
        title: "Fehler beim Senden",
        description: "Ihre Nachricht konnte leider nicht gesendet werden. Bitte versuchen Sie es später noch einmal.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="kontakt" className="py-24 bg-[var(--bg-secondary)] border-t border-[var(--input-border)]/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6">
            {content?.contact_title || 'Kontakt'}
          </h2>
          <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mx-auto mb-6"></div>
          <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
            {content?.contact_subtitle || 'Lass uns dein Projekt besprechen'}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-8"
          >
            <div>
              <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-6">
                Moos Flow Designs
              </h3>
              <p className="text-[var(--text-secondary)] leading-relaxed mb-8 whitespace-pre-line">
                {content?.contact_intro || 'Ich freue mich darauf, von Ihrem Projekt zu hören. Ob Moosbild, Mooswand oder individuelles Designobjekt – gemeinsam verwirklichen wir Ihre Vision.'}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-[hsl(var(--accent-green))]" />
                </div>
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)] mb-1">Standort</h4>
                  <p className="text-[var(--text-secondary)]">{locationText}</p>
                  <p className="text-sm text-[var(--text-muted)] mt-1">
                    Handgefertigt in Salzburg, Österreich
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center">
                  <Phone className="w-6 h-6 text-[hsl(var(--accent-green))]" />
                </div>
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)] mb-1">Telefon</h4>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="text-[var(--text-secondary)] hover:text-[hsl(var(--accent-green))] transition-colors">{phone}</a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center">
                  <Mail className="w-6 h-6 text-[hsl(var(--accent-green))]" />
                </div>
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)] mb-1">E-Mail</h4>
                  <a href={`mailto:${contactEmail}`} className="text-[var(--text-secondary)] hover:text-[hsl(var(--accent-green))] transition-colors">{contactEmail}</a>
                  <p className="text-sm text-[var(--text-muted)] mt-1">
                    Ich antworte innerhalb von 24 Stunden
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[hsl(var(--accent-green))]/10 flex items-center justify-center">
                  <Instagram className="w-6 h-6 text-[hsl(var(--accent-green))]" />
                </div>
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)] mb-1">Social Media</h4>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[hsl(var(--accent-green))] hover:opacity-80 transition-opacity"
                  >
                    {instagramHandle}
                  </a>
                  <p className="text-sm text-[var(--text-muted)] mt-1">
                    Folgen Sie mir für Inspiration
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <form onSubmit={handleSubmit} className="space-y-6 bg-[var(--bg-primary)] p-8 rounded-2xl shadow-sm border border-[var(--input-border)]">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[var(--text-primary)] font-sans font-medium">
                  Name *
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ihr Name"
                  disabled={isSubmitting}
                  className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)] focus-visible:ring-[hsl(var(--accent-green))] focus-visible:border-[hsl(var(--accent-green))]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-[var(--text-primary)] font-sans font-medium">
                  E-Mail *
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ihre@email.com"
                  disabled={isSubmitting}
                  className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)] focus-visible:ring-[hsl(var(--accent-green))] focus-visible:border-[hsl(var(--accent-green))]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="projectDescription" className="text-[var(--text-primary)] font-sans font-medium">
                  Projektbeschreibung
                </Label>
                <Textarea
                  id="projectDescription"
                  name="projectDescription"
                  value={formData.projectDescription}
                  onChange={handleChange}
                  placeholder="Beschreiben Sie Ihr Projekt (z.B. gewünschte Größe, Farben, Verwendungszweck)"
                  disabled={isSubmitting}
                  className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)] focus-visible:ring-[hsl(var(--accent-green))] focus-visible:border-[hsl(var(--accent-green))] min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-[var(--text-primary)] font-sans font-medium">
                  Nachricht *
                </Label>
                <Textarea
                  id="message"
                  name="message"
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Ihre Nachricht an mich"
                  disabled={isSubmitting}
                  className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)] focus-visible:ring-[hsl(var(--accent-green))] focus-visible:border-[hsl(var(--accent-green))] min-h-[120px]"
                />
              </div>

              <div className="flex items-start space-x-3 pt-2">
                <Checkbox
                  id="privacy"
                  checked={formData.privacyAccepted}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, privacyAccepted: checked }))
                  }
                  disabled={isSubmitting}
                  className="mt-1 border-[var(--input-border)] data-[state=checked]:bg-[hsl(var(--accent-green))] data-[state=checked]:border-[hsl(var(--accent-green))]"
                />
                <Label htmlFor="privacy" className="text-sm text-[var(--text-secondary)] leading-relaxed cursor-pointer font-sans font-normal">
                  Ich habe die <a href="#" className="text-[hsl(var(--accent-green))] hover:underline">Datenschutzerklärung</a> zur 
                  Kenntnis genommen. Ich stimme zu, dass meine Angaben zur Kontaktaufnahme 
                  und für Rückfragen dauerhaft gespeichert werden. *
                </Label>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[hsl(var(--accent-green))] hover:opacity-90 text-white py-6 text-lg font-medium font-sans mt-4 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Wird gesendet...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Nachricht senden
                  </>
                )}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
