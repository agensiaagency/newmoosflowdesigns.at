import React, { useState, useEffect } from 'react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/hooks/use-toast';
import { Save, Upload, Trash, Eye, EyeOff, Mail, Phone, MapPin, Instagram, Image as ImageIcon, MessageSquare } from 'lucide-react';

const SiteSettingsTab = ({ onUnreadCountChange }) => {
  const { settings, loading: settingsLoading, updateSettings } = useSiteSettings();
  const { toast } = useToast();
  const [formData, setFormData] = useState({});
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const fetchMessages = async () => {
    setMessagesLoading(true);
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching messages:', error);
    } else {
      const fetchedMessages = data || [];
      setMessages(fetchedMessages);
      const unread = fetchedMessages.filter(m => !m.is_read).length;
      if (onUnreadCountChange) {
        onUnreadCountChange(unread);
      }
    }
    setMessagesLoading(false);
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const result = await updateSettings(formData);
    setIsSaving(false);
    
    if (result.success) {
      toast({ title: 'Erfolg', description: 'Einstellungen wurden gespeichert.' });
    } else {
      toast({ title: 'Fehler', description: result.error, variant: 'destructive' });
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.match('image/(jpeg|png|webp)') || file.size > 5 * 1024 * 1024) {
      toast({ title: 'Fehler', description: 'Nur JPG/PNG/WEBP bis 5MB erlaubt.', variant: 'destructive' });
      return;
    }

    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = `branding/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('gallery-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('gallery-images')
        .getPublicUrl(filePath);

      const result = await updateSettings({ ...formData, logo_url: urlData.publicUrl });
      if (result.success) {
        toast({ title: 'Erfolg', description: 'Logo wurde aktualisiert.' });
      }
    } catch (error) {
      toast({ title: 'Fehler', description: error.message, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleMarkAsRead = async (id, currentStatus) => {
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: !currentStatus })
      .eq('id', id);
      
    if (!error) {
      const updatedMessages = messages.map(m => m.id === id ? { ...m, is_read: !currentStatus } : m);
      setMessages(updatedMessages);
      const newUnreadCount = updatedMessages.filter(m => !m.is_read).length;
      if (onUnreadCountChange) {
        onUnreadCountChange(newUnreadCount);
      }
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!window.confirm('Nachricht wirklich löschen?')) return;
    
    const { error } = await supabase
      .from('contact_messages')
      .delete()
      .eq('id', id);
      
    if (!error) {
      const updatedMessages = messages.filter(m => m.id !== id);
      setMessages(updatedMessages);
      const newUnreadCount = updatedMessages.filter(m => !m.is_read).length;
      if (onUnreadCountChange) {
        onUnreadCountChange(newUnreadCount);
      }
      toast({ title: 'Erfolg', description: 'Nachricht gelöscht.' });
    }
  };

  if (settingsLoading) return <div className="p-8 text-white">Lade Einstellungen...</div>;

  const unreadCount = messages.filter(m => !m.is_read).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><SettingsIcon /> Kontakt & Social Media</h2>
        <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">E-Mail</label>
              <div className="flex bg-gray-900 border border-gray-700 rounded-lg overflow-hidden focus-within:border-blue-500">
                <span className="p-3 text-gray-500"><Mail size={18} /></span>
                <input type="email" name="contact_email" value={formData.contact_email || ''} onChange={handleInputChange} className="w-full bg-transparent p-3 text-white focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Telefon</label>
              <div className="flex bg-gray-900 border border-gray-700 rounded-lg overflow-hidden focus-within:border-blue-500">
                <span className="p-3 text-gray-500"><Phone size={18} /></span>
                <input type="text" name="phone" value={formData.phone || ''} onChange={handleInputChange} className="w-full bg-transparent p-3 text-white focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Standort</label>
              <div className="flex bg-gray-900 border border-gray-700 rounded-lg overflow-hidden focus-within:border-blue-500">
                <span className="p-3 text-gray-500"><MapPin size={18} /></span>
                <input type="text" name="location_text" value={formData.location_text || ''} onChange={handleInputChange} className="w-full bg-transparent p-3 text-white focus:outline-none" />
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Instagram Handle</label>
              <div className="flex bg-gray-900 border border-gray-700 rounded-lg overflow-hidden focus-within:border-blue-500">
                <span className="p-3 text-gray-500"><Instagram size={18} /></span>
                <input type="text" name="instagram_handle" value={formData.instagram_handle || ''} onChange={handleInputChange} className="w-full bg-transparent p-3 text-white focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Instagram URL</label>
              <div className="flex bg-gray-900 border border-gray-700 rounded-lg overflow-hidden focus-within:border-blue-500">
                <span className="p-3 text-gray-500"><Instagram size={18} /></span>
                <input type="url" name="instagram_url" value={formData.instagram_url || ''} onChange={handleInputChange} className="w-full bg-transparent p-3 text-white focus:outline-none" />
              </div>
            </div>
          </div>
          
          <div className="md:col-span-2 flex justify-end mt-4">
            <button type="submit" disabled={isSaving} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-50">
              <Save size={18} /> {isSaving ? 'Speichere...' : 'Einstellungen speichern'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><ImageIcon /> Logo & Branding</h2>
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 w-full md:w-64 h-40 flex items-center justify-center relative group overflow-hidden">
            {formData.logo_url ? (
              <img src={formData.logo_url} alt="Site Logo" className="max-w-full max-h-full object-contain" />
            ) : (
              <span className="text-gray-500">Kein Logo</span>
            )}
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div 
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium flex items-center justify-center gap-2 relative overflow-hidden cursor-pointer"
                style={{ opacity: isUploading ? 0.5 : 1, pointerEvents: isUploading ? 'none' : 'auto' }}
              >
                <Upload size={16} /> Ändern
                <input 
                  type="file" 
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                  accept="image/jpeg,image/png,image/webp" 
                  onChange={handleLogoUpload} 
                  disabled={isUploading} 
                />
              </div>
            </div>
          </div>
          <div className="flex-1 space-y-2 text-gray-400 text-sm">
            <p className="font-medium text-gray-300">Hinweise zum Logo:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Empfohlenes Format: PNG (transparent) oder WEBP</li>
              <li>Maximalgröße: 5MB</li>
              <li>Wird im Header und Footer der Seite verwendet</li>
            </ul>
            {isUploading && <p className="text-blue-400 animate-pulse mt-4">Wird hochgeladen...</p>}
          </div>
        </div>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2"><MessageSquare /> Kontaktanfragen</h2>
          {unreadCount > 0 && <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-bold">{unreadCount} ungelesen</span>}
        </div>
        
        {messagesLoading ? (
          <p className="text-gray-500">Lade Nachrichten...</p>
        ) : messages.length === 0 ? (
          <p className="text-gray-500 bg-gray-900 p-8 rounded-xl text-center border border-gray-700">Keine Kontaktanfragen vorhanden.</p>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`p-4 rounded-xl border ${msg.is_read ? 'bg-gray-900 border-gray-700' : 'bg-gray-800 border-blue-500/50'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold flex items-center gap-2">
                      {msg.name} {!msg.is_read && <span className="w-2 h-2 rounded-full bg-blue-500"></span>}
                    </h3>
                    <a href={`mailto:${msg.email}`} className="text-sm text-blue-400 hover:underline">{msg.email}</a>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{new Date(msg.created_at).toLocaleDateString('de-DE')}</span>
                    <button onClick={() => handleMarkAsRead(msg.id, msg.is_read)} className="p-1.5 rounded-md hover:bg-gray-700 text-gray-400 transition-colors" title={msg.is_read ? "Als ungelesen markieren" : "Als gelesen markieren"}>
                      {msg.is_read ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button onClick={() => handleDeleteMessage(msg.id)} className="p-1.5 rounded-md hover:bg-red-900/50 text-red-400 transition-colors" title="Löschen">
                      <Trash size={16} />
                    </button>
                  </div>
                </div>
                <div className="text-sm text-gray-300 bg-gray-950 p-3 rounded-lg mt-3 whitespace-pre-wrap">
                  {msg.message}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

const SettingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>;

export default SiteSettingsTab;