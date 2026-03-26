import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { usePageContent } from '@/hooks/usePageContent';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, ExternalLink } from 'lucide-react';

const SECTIONS = [
  {
    id: 'hero',
    title: 'Hero Bereich (Startseite)',
    hash: '#home',
    fields: [
      { key: 'hero_title', label: 'Haupttitel', type: 'text' },
      { key: 'hero_subtitle', label: 'Untertitel', type: 'text' }
    ]
  },
  {
    id: 'about',
    title: 'Über Uns / Handwerk',
    hash: '#handwerk',
    fields: [
      { key: 'about_text_1', label: 'Text Absatz 1', type: 'richtext' },
      { key: 'about_text_2', label: 'Text Absatz 2', type: 'richtext' },
      { key: 'about_text_3', label: 'Text Absatz 3', type: 'richtext' }
    ]
  },
  {
    id: 'contact',
    title: 'Kontaktbereich',
    hash: '#kontakt',
    fields: [
      { key: 'contact_title', label: 'Titel', type: 'text' },
      { key: 'contact_subtitle', label: 'Untertitel', type: 'text' },
      { key: 'contact_intro', label: 'Einleitungstext', type: 'richtext' }
    ]
  },
  {
    id: 'footer',
    title: 'Footer',
    hash: '#footer',
    fields: [
      { key: 'footer_tagline', label: 'Footer Slogan', type: 'text' },
      { key: 'footer_credit', label: 'Copyright Text', type: 'text' }
    ]
  }
];

export function ContentTab() {
  const { content, loading, updateContent } = usePageContent();
  const { toast } = useToast();
  const [formData, setFormData] = useState({});
  const [savingSections, setSavingSections] = useState({});

  useEffect(() => {
    if (content) {
      setFormData(content);
    }
  }, [content]);

  const handleInputChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSection = async (sectionId, fields) => {
    setSavingSections(prev => ({ ...prev, [sectionId]: true }));
    let hasError = false;

    try {
      for (const field of fields) {
        if (formData[field.key] !== content[field.key]) {
          const result = await updateContent(field.key, formData[field.key]);
          if (!result.success) hasError = true;
        }
      }

      if (hasError) {
        toast({ title: 'Fehler', description: 'Einige Inhalte konnten nicht gespeichert werden.', variant: 'destructive' });
      } else {
        toast({ title: 'Erfolg', description: 'Inhalte erfolgreich gespeichert.' });
      }
    } catch (err) {
      toast({ title: 'Fehler', description: 'Ein unerwarteter Fehler ist aufgetreten.', variant: 'destructive' });
    } finally {
      setSavingSections(prev => ({ ...prev, [sectionId]: false }));
    }
  };

  const openPreview = (hash) => {
    window.open(`/${hash}`, '_blank');
  };

  if (loading && !Object.keys(formData).length) {
    return (
      <div className="flex justify-center items-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--accent-green))]" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[var(--text-primary)]">Inhalte verwalten</h2>
        <p className="text-[var(--text-secondary)] text-sm">Passen Sie hier die Texte der Startseite an.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {SECTIONS.map((section) => {
          const isSaving = savingSections[section.id];
          return (
            <div key={section.id} className="bg-gray-800 rounded-2xl border border-gray-700 shadow-lg p-6 flex flex-col">
              <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                <h3 className="text-lg font-bold text-white">{section.title}</h3>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => openPreview(section.hash)}
                  className="text-gray-300 border-gray-600 hover:bg-gray-700"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Vorschau
                </Button>
              </div>

              <div className="space-y-5 flex-1">
                {section.fields.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label className="text-gray-300">{field.label}</Label>
                    {field.type === 'richtext' ? (
                      <Textarea
                        value={formData[field.key] || ''}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        className="bg-gray-900 border-gray-600 text-white resize-none h-24 focus:border-[hsl(var(--accent-green))]"
                      />
                    ) : (
                      <Input
                        value={formData[field.key] || ''}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        className="bg-gray-900 border-gray-600 text-white focus:border-[hsl(var(--accent-green))]"
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-700 flex justify-end">
                <Button
                  onClick={() => handleSaveSection(section.id, section.fields)}
                  disabled={isSaving}
                  className="bg-[hsl(var(--accent-green))] hover:bg-[hsl(var(--accent-green))]/90 text-white"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Speichern
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}