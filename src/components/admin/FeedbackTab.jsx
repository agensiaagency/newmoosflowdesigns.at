import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/hooks/use-toast';
import { Send, Upload, Clock, CheckCircle, AlertCircle, Info } from 'lucide-react';

const FeedbackTab = () => {
  const { toast } = useToast();
  const [subject, setSubject] = useState('revision');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFeedbacks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('feedback_requests')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (!error && data) {
      setFeedbacks(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      toast({ title: 'Fehler', description: 'Bitte beschreiben Sie Ihr Anliegen.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      let screenshotUrl = null;

      if (file) {
        if (!file.type.match('image/(jpeg|png)') || file.size > 5 * 1024 * 1024) {
          throw new Error('Nur JPG/PNG bis 5MB erlaubt.');
        }
        
        const fileExt = file.name.split('.').pop();
        const fileName = `feedback-${Date.now()}.${fileExt}`;
        const filePath = `feedback/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('gallery-images')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('gallery-images')
          .getPublicUrl(filePath);
          
        screenshotUrl = urlData.publicUrl;
      }

      const { error } = await supabase
        .from('feedback_requests')
        .insert([{
          subject,
          description,
          screenshot_url: screenshotUrl,
          status: 'pending'
        }]);

      if (error) throw error;

      toast({ title: 'Erfolg', description: 'Feedback wurde erfolgreich gesendet.' });
      setSubject('revision');
      setDescription('');
      setFile(null);
      fetchFeedbacks();
      
    } catch (err) {
      toast({ title: 'Fehler', description: err.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'completed': return <span className="bg-green-900/50 text-green-400 border border-green-800 px-2 py-1 rounded text-xs flex items-center gap-1"><CheckCircle size={12}/> Abgeschlossen</span>;
      case 'in_progress': return <span className="bg-blue-900/50 text-blue-400 border border-blue-800 px-2 py-1 rounded text-xs flex items-center gap-1"><Clock size={12}/> In Bearbeitung</span>;
      default: return <span className="bg-yellow-900/50 text-yellow-400 border border-yellow-800 px-2 py-1 rounded text-xs flex items-center gap-1"><AlertCircle size={12}/> Offen</span>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-800/50 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
            <Info size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold mb-1">Agensia Revisionen-Paket</h2>
            <p className="text-gray-300 text-sm mb-4">Ihr aktuelles Wartungspaket beinhaltet 2 kostenfreie Revisionen pro Monat.</p>
            <div className="inline-flex items-center gap-2 bg-gray-900/50 px-4 py-2 rounded-lg border border-gray-700 text-sm">
              <span className="text-gray-400">Verbleibende Revisionen diesen Monat:</span>
              <span className="font-bold text-white text-lg">2</span>
            </div>
            <p className="text-xs text-gray-500 mt-3">Zusätzliche Änderungen werden nach Aufwand (85€/Std) berechnet. Bugs und kritische Fehler sind kostenfrei abgedeckt.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">Neues Feedback senden</h3>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Betreff / Art der Anfrage</label>
              <select 
                value={subject} 
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="revision">Design- & Inhaltsänderung (Revision)</option>
                <option value="bug">Fehler / Bug melden</option>
                <option value="other">Sonstiges</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">Beschreibung</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Bitte beschreiben Sie Ihr Anliegen so detailliert wie möglich..."
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 resize-none"
              ></textarea>
            </div>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">Screenshot (optional)</label>
              <div className="flex items-center gap-4">
                <div 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium flex items-center justify-center gap-2 relative overflow-hidden w-full cursor-pointer transition-colors"
                  style={{ opacity: isSubmitting ? 0.5 : 1, pointerEvents: isSubmitting ? 'none' : 'auto' }}
                >
                  <Upload size={16} /> {file ? file.name : 'Bild auswählen (JPG/PNG)'}
                  <input 
                    type="file" 
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
                    accept="image/jpeg,image/png" 
                    onChange={(e) => setFile(e.target.files[0])} 
                    disabled={isSubmitting} 
                  />
                </div>
                {file && (
                  <button type="button" onClick={() => setFile(null)} className="text-red-400 text-sm hover:underline shrink-0 px-2">
                    Entfernen
                  </button>
                )}
              </div>
            </div>
            
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-2"
            >
              <Send size={18} /> {isSubmitting ? 'Wird gesendet...' : 'An Agensia senden'}
            </button>
          </form>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-bold mb-6">Bisherige Anfragen</h3>
          
          {loading ? (
            <p className="text-gray-400">Lade Verlauf...</p>
          ) : feedbacks.length === 0 ? (
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 text-center text-gray-500">
              Noch keine Anfragen gesendet.
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {feedbacks.map(fb => (
                <div key={fb.id} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-sm">
                      {fb.subject === 'revision' ? 'Design/Inhalt' : fb.subject === 'bug' ? 'Fehler/Bug' : 'Sonstiges'}
                    </span>
                    {getStatusBadge(fb.status)}
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{new Date(fb.created_at).toLocaleDateString('de-DE', { hour: '2-digit', minute:'2-digit' })}</p>
                  <p className="text-sm text-gray-300 line-clamp-3">{fb.description}</p>
                  {fb.screenshot_url && (
                    <a href={fb.screenshot_url} target="_blank" rel="noopener noreferrer" className="text-blue-400 text-xs mt-2 inline-block hover:underline">
                      📎 Screenshot ansehen
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
};

export default FeedbackTab;