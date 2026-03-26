import React, { useState, useEffect } from 'react';
import { useSEOSettings } from '@/hooks/useSEOSettings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Save, Loader2, Image as ImageIcon } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { toast } from 'sonner';

const PAGES = [
  { id: 'home', name: 'Startseite' },
  { id: 'impressum', name: 'Impressum' },
  { id: 'rentiermoos', name: 'Moosart: Rentiermoos' },
  { id: 'flachmoos', name: 'Moosart: Flachmoos' },
  { id: 'kugelmoos', name: 'Moosart: Kugelmoos' },
  { id: 'minikugelmoos', name: 'Moosart: Mini-Kugelmoos' },
  { id: 'provencemoos', name: 'Moosart: Provence Moos' },
  { id: 'farnmoos', name: 'Moosart: Farnmoos' },
  { id: 'flechtenkugelmoos', name: 'Moosart: Flechtenkugelmoos' }
];

const SEOTab = () => {
  const [selectedPage, setSelectedPage] = useState(PAGES[0].id);
  const { seoData, loading, updateSEOSettings } = useSEOSettings(selectedPage);
  
  const [formData, setFormData] = useState({
    meta_title: '',
    meta_description: '',
    keywords: '',
    og_title: '',
    og_description: '',
    og_image: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (seoData) {
      setFormData({
        meta_title: seoData.meta_title || '',
        meta_description: seoData.meta_description || '',
        keywords: seoData.keywords || '',
        og_title: seoData.og_title || '',
        og_description: seoData.og_description || '',
        og_image: seoData.og_image || ''
      });
    }
  }, [seoData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const result = await updateSEOSettings(formData);
    setIsSaving(false);
    
    if (result.success) {
      toast.success('SEO-Einstellungen gespeichert!');
    } else {
      toast.error('Fehler beim Speichern: ' + result.error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.match('image/(jpeg|png|webp)') || file.size > 5 * 1024 * 1024) {
      toast.error('Nur JPG/PNG/WEBP bis 5MB erlaubt.');
      return;
    }

    setIsUploading(true);
    try {
      const client = getSupabaseClient();
      const fileExt = file.name.split('.').pop();
      const fileName = `seo-${selectedPage}-${Date.now()}.${fileExt}`;
      const filePath = `seo/${fileName}`;

      const { error: uploadError } = await client.storage
        .from('gallery-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = client.storage
        .from('gallery-images')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, og_image: urlData.publicUrl }));
      toast.success('Bild hochgeladen!');
    } catch (error) {
      toast.error('Upload fehlgeschlagen: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const getCharacterColor = (current, max) => {
    const ratio = current / max;
    if (ratio <= 0.8) return 'text-green-500';
    if (ratio <= 1) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getSerpUrl = () => {
    if (selectedPage === 'home') return 'moosflowdesigns.at';
    if (selectedPage === 'impressum') return 'moosflowdesigns.at › impressum';
    return `moosflowdesigns.at › moosarten › ${selectedPage}`;
  };

  if (loading && !seoData) {
    return <div className="p-8 text-center text-gray-500 flex justify-center"><Loader2 className="animate-spin w-8 h-8" /></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header & Page Selector */}
      <div className="bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--input-border)] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">SEO Management</h2>
          <p className="text-[var(--text-secondary)] text-sm">Verwalten Sie Meta-Tags für Google und Social Media</p>
        </div>
        <div className="flex items-center gap-3">
          <Label htmlFor="page-select" className="shrink-0 text-[var(--text-primary)]">Seite:</Label>
          <select 
            id="page-select"
            value={selectedPage} 
            onChange={(e) => setSelectedPage(e.target.value)}
            className="bg-[var(--bg-secondary)] border border-[var(--input-border)] text-[var(--text-primary)] rounded-lg px-4 py-2 outline-none focus:border-[hsl(var(--accent-green))]"
          >
            {PAGES.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Meta Tags */}
        <div className="space-y-8">
          
          <div className="bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--input-border)] shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-[var(--text-primary)] border-b border-[var(--input-border)] pb-3">Standard Meta-Tags</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="meta_title" className="text-[var(--text-primary)]">Meta Title</Label>
                <span className={`text-xs font-bold ${getCharacterColor(formData.meta_title.length, 70)}`}>
                  {formData.meta_title.length} / 70
                </span>
              </div>
              <Input 
                id="meta_title"
                name="meta_title" 
                value={formData.meta_title} 
                onChange={handleChange}
                placeholder="Seitentitel für Suchmaschinen"
                className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="meta_description" className="text-[var(--text-primary)]">Meta Description</Label>
                <span className={`text-xs font-bold ${getCharacterColor(formData.meta_description.length, 160)}`}>
                  {formData.meta_description.length} / 160
                </span>
              </div>
              <Textarea 
                id="meta_description"
                name="meta_description" 
                value={formData.meta_description} 
                onChange={handleChange}
                rows={4}
                placeholder="Kurze Beschreibung der Seite (wird in den Suchergebnissen angezeigt)"
                className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)] resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="keywords" className="text-[var(--text-primary)]">Keywords</Label>
              <Input 
                id="keywords"
                name="keywords" 
                value={formData.keywords} 
                onChange={handleChange}
                placeholder="moos, bilder, natur (kommagetrennt)"
                className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)]"
              />
            </div>
          </div>

          <div className="bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--input-border)] shadow-sm">
            <h3 className="text-lg font-bold text-[var(--text-primary)] border-b border-[var(--input-border)] pb-3 mb-4">Google Vorschau</h3>
            <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 font-sans">
              <div className="text-sm text-gray-800 mb-1 flex items-center gap-2">
                <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs overflow-hidden">
                   <img src="https://horizons-cdn.hostinger.com/3add0ce0-2a67-4ff0-a85e-412b1b6ceb1d/1d24512a885acdc074cfa49db5be9b9b.png" alt="logo" className="w-full h-full object-cover"/>
                </div>
                <span>
                  <span className="font-medium">Moos Flow Designs</span><br/>
                  <span className="text-xs text-gray-500">https://{getSerpUrl()}</span>
                </span>
              </div>
              <h4 className="text-[20px] text-[#1a0dab] hover:underline cursor-pointer truncate mb-1 leading-tight">
                {formData.meta_title || 'Titel eingeben...'}
              </h4>
              <p className="text-sm text-[#4d5156] line-clamp-2 leading-snug">
                {formData.meta_description || 'Beschreibung eingeben, um zu sehen, wie sie in den Google-Suchergebnissen aussieht...'}
              </p>
            </div>
          </div>

        </div>

        {/* Right Column: Open Graph */}
        <div className="space-y-8">
          
          <div className="bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--input-border)] shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-[var(--text-primary)] border-b border-[var(--input-border)] pb-3">Social Media (Open Graph)</h3>
            
            <div className="space-y-2">
              <Label htmlFor="og_title" className="text-[var(--text-primary)]">OG Title (Optional)</Label>
              <Input 
                id="og_title"
                name="og_title" 
                value={formData.og_title} 
                onChange={handleChange}
                placeholder={formData.meta_title || "Spezieller Titel für Social Media"}
                className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)]"
              />
              <p className="text-xs text-[var(--text-secondary)]">Leer lassen, um den Meta Title zu verwenden.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="og_description" className="text-[var(--text-primary)]">OG Description (Optional)</Label>
              <Textarea 
                id="og_description"
                name="og_description" 
                value={formData.og_description} 
                onChange={handleChange}
                rows={3}
                placeholder={formData.meta_description || "Spezielle Beschreibung für Social Media"}
                className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)] resize-none"
              />
              <p className="text-xs text-[var(--text-secondary)]">Leer lassen, um die Meta Description zu verwenden.</p>
            </div>

            <div className="space-y-4 pt-2">
              <Label className="text-[var(--text-primary)]">OG Image</Label>
              
              <div className="flex gap-4 items-start">
                <div className="w-32 h-32 shrink-0 bg-[var(--bg-secondary)] border border-[var(--input-border)] rounded-xl flex items-center justify-center overflow-hidden">
                  {formData.og_image ? (
                    <img src={formData.og_image} alt="OG Preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-[var(--text-muted)]" />
                  )}
                </div>
                
                <div className="flex-1 space-y-3">
                  <Input 
                    name="og_image" 
                    value={formData.og_image} 
                    onChange={handleChange}
                    placeholder="Bild-URL oder hochladen..."
                    className="bg-[var(--input-bg)] text-[var(--text-primary)] border-[var(--input-border)] text-sm"
                  />
                  
                  <div className="relative">
                    <Button 
                      type="button" 
                      variant="outline" 
                      disabled={isUploading}
                      className="w-full flex items-center gap-2"
                    >
                      {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      Bild hochladen
                    </Button>
                    <input 
                      type="file" 
                      accept="image/jpeg,image/png,image/webp" 
                      onChange={handleImageUpload}
                      disabled={isUploading}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full"
                    />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">Empfohlen: 1200x630px (JPG/PNG/WEBP)</p>
                </div>
              </div>
            </div>

          </div>

          <div className="flex justify-end">
            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="bg-[hsl(var(--accent-green))] hover:bg-[hsl(var(--accent-green))]/90 text-white px-8 py-6 rounded-xl text-lg flex items-center gap-2"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Speichern
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SEOTab;