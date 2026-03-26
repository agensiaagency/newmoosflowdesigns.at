import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Trash2, Loader2, Save } from 'lucide-react';
import { useAdminSession } from '@/hooks/useAdminSession';
import { useToast } from '@/hooks/use-toast';
import { mossData } from '@/data/mossData';
import { getSupabaseClient } from '@/lib/supabaseClient';

const EditImageModal = ({ image, isOpen, onClose, onSave, onDelete }) => {
  const { isLoggedIn } = useAdminSession();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    title: '',
    alt_text: '',
    description: '',
    category: 'galerie',
    visible: false
  });
  
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (image && isOpen) {
      setFormData({
        title: image.title || '',
        alt_text: image.alt_text || image.title || '',
        description: image.description || '',
        category: image.category || 'galerie',
        visible: image.visible || false
      });
    }
  }, [image, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const client = getSupabaseClient();
    if (!client) {
      toast({ description: 'Datenbankverbindung noch nicht bereit.', variant: 'destructive' });
      return;
    }

    if (!isLoggedIn) { toast({ description: 'Sitzung abgelaufen', variant: 'destructive' }); return; }
    
    setIsProcessing(true);
    try {
      // Ensure alt_text matches title if title is updated
      const updates = { 
        ...formData,
        alt_text: formData.title || formData.alt_text 
      };
      
      const success = await onSave(image.id, updates);
      if (success) onClose();
    } catch (e) {
      console.error(e);
      toast({ description: 'Speicherfehler. Bitte versuchen Sie es erneut.', variant: 'destructive' });
    } finally { 
      setIsProcessing(false); 
    }
  };

  const handleDelete = async () => {
    const client = getSupabaseClient();
    if (!client) {
      toast({ description: 'Datenbankverbindung noch nicht bereit.', variant: 'destructive' });
      return;
    }

    if (!isLoggedIn) return;
    setIsProcessing(true);
    await onDelete(image.id, image.filename, image.category);
    setIsProcessing(false);
    onClose();
  };

  if (!image) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-[var(--bg-primary)] border-[var(--input-border)]">
        <DialogTitle className="text-xl font-serif mb-4">Foto bearbeiten</DialogTitle>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[var(--input-border)] bg-gray-100 dark:bg-gray-800">
               <img src={image.url} alt={formData.title} className="w-full h-full object-cover" />
            </div>
            
            <div className="flex items-center justify-between p-4 bg-[var(--bg-secondary)] border border-[var(--input-border)] rounded-xl">
              <div>
                <label className="font-bold text-sm block">Sichtbarkeit</label>
                <span className="text-xs text-[var(--text-secondary)]">{formData.visible ? 'Öffentlich sichtbar' : 'Als Entwurf gespeichert'}</span>
              </div>
              <Switch 
                checked={formData.visible} 
                onCheckedChange={(val) => setFormData(prev => ({...prev, visible: val}))} 
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Kategorie</label>
              <select 
                name="category"
                value={formData.category} 
                onChange={handleChange} 
                className="w-full p-2.5 text-sm border border-[var(--input-border)] rounded-lg bg-[var(--input-bg)] focus:ring-2 focus:ring-[hsl(var(--accent-green))]"
              >
                <option value="galerie">Allgemeine Galerie</option>
                {mossData.map(moss => (
                  <option key={moss.id} value={moss.name}>{moss.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Titel</label>
              <input 
                type="text" 
                name="title"
                value={formData.title} 
                onChange={handleChange} 
                className="w-full p-2.5 text-sm border border-[var(--input-border)] rounded-lg bg-[var(--input-bg)] focus:ring-2 focus:ring-[hsl(var(--accent-green))]" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Beschreibung</label>
              <textarea 
                name="description"
                value={formData.description} 
                onChange={handleChange} 
                rows={4}
                className="w-full p-2.5 text-sm border border-[var(--input-border)] rounded-lg bg-[var(--input-bg)] focus:ring-2 focus:ring-[hsl(var(--accent-green))] resize-none" 
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-6 mt-2 border-t border-[var(--input-border)]">
          <button 
            onClick={handleDelete} 
            disabled={isProcessing} 
            className="px-4 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Löschen</span>
          </button>
          
          <div className="flex-1 flex justify-end gap-3">
            <button 
              onClick={onClose} 
              disabled={isProcessing} 
              className="px-4 py-2.5 text-sm font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] rounded-lg transition-colors"
            >
              Abbrechen
            </button>
            <button 
              onClick={handleSave} 
              disabled={isProcessing} 
              className="px-6 py-2.5 bg-[hsl(var(--accent-green))] hover:bg-[hsl(var(--accent-green))]/90 text-white text-sm font-bold rounded-lg flex items-center gap-2 shadow-sm transition-colors disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
              Speichern
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
export default EditImageModal;