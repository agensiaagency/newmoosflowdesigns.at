import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Loader2, Save } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { useAdminSession } from '@/hooks/useAdminSession';

const LEGAL_FORMS = ["Einzelunternehmen", "e.U.", "OG", "KG", "GmbH", "GmbH & Co KG", "AG", "Verein", "Freiberufler/in"];

const ImpressumTab = () => {
  const { isLoggedIn, username } = useAdminSession();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [recordId, setRecordId] = useState(null);
  
  const [formData, setFormData] = useState({
    company_name: '', legal_form: 'Einzelunternehmen', owner_name: '', company_number: '',
    uid_number: '', street: '', postal_code: '', city: '', country: 'Österreich', email: '', phone: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      const client = getSupabaseClient();
      if (!client) {
        setLoading(false);
        return;
      }
      
      try {
        const { data, error } = await client.from('impressum_data').select('*').single();
        if (error && error.code !== 'PGRST116') throw error; 
        
        if (data) {
          setRecordId(data.id);
          setFormData(prev => ({ ...prev, ...data }));
        }
      } catch (err) {
        console.error("Error fetching impressum:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const validateForm = () => {
    const required = ['company_name', 'owner_name', 'street', 'postal_code', 'city', 'email'];
    const missing = required.filter(f => !formData[f]);
    if (missing.length > 0) {
      toast({ title: 'Validierungsfehler', description: 'Bitte füllen Sie alle Pflichtfelder aus.', variant: 'destructive' });
      return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      toast({ title: 'Validierungsfehler', description: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', variant: 'destructive' });
      return false;
    }
    return true;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    const client = getSupabaseClient();
    if (!client) {
      toast({ title: 'Fehler', description: 'Datenbankverbindung nicht verfügbar.', variant: 'destructive' });
      return;
    }

    if (!isLoggedIn) {
      toast({ title: 'Sitzung abgelaufen', description: 'Bitte melden Sie sich erneut an.', variant: 'destructive' });
      return;
    }
    
    setIsSaving(true);
    const payload = { ...formData, admin_id: username || 'admin', updated_at: new Date().toISOString() };

    try {
      if (recordId) {
        const { error } = await client.from('impressum_data').update(payload).eq('id', recordId);
        if (error) throw error;
      } else {
        const { data, error } = await client.from('impressum_data').insert([payload]).select().single();
        if (error) throw error;
        setRecordId(data.id);
      }
      toast({ title: 'Erfolg', description: 'Impressum erfolgreich gespeichert.' });
    } catch (err) {
      console.error("Save error:", err);
      toast({ title: 'Speicherfehler', description: 'Fehler beim Speichern. Überprüfen Sie Ihre Rechte.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl mx-auto pb-12">
      <div className="bg-[var(--bg-primary)] p-6 md:p-8 rounded-3xl shadow-sm border border-[var(--input-border)]">
        <h2 className="text-xl font-serif font-bold text-[var(--text-primary)] mb-6">Unternehmen</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2"><Label htmlFor="company_name">Firmenname *</Label><Input id="company_name" name="company_name" required value={formData.company_name} onChange={handleChange} /></div>
          <div className="space-y-2"><Label htmlFor="legal_form">Rechtsform *</Label>
            <select id="legal_form" name="legal_form" required value={formData.legal_form} onChange={handleChange} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {LEGAL_FORMS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div className="space-y-2"><Label htmlFor="owner_name">Inhaber *</Label><Input id="owner_name" name="owner_name" required value={formData.formData} onChange={handleChange} /></div>
          <div className="space-y-2"><Label htmlFor="company_number">Firmenbuchnummer</Label><Input id="company_number" name="company_number" value={formData.company_number} onChange={handleChange} /></div>
          <div className="space-y-2"><Label htmlFor="uid_number">UID-Nummer</Label><Input id="uid_number" name="uid_number" value={formData.uid_number} onChange={handleChange} /></div>
        </div>
      </div>
      <div className="bg-[var(--bg-primary)] p-6 md:p-8 rounded-3xl shadow-sm border border-[var(--input-border)]">
        <h2 className="text-xl font-serif font-bold text-[var(--text-primary)] mb-6">Kontakt</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2"><Label htmlFor="street">Straße *</Label><Input id="street" name="street" required value={formData.street} onChange={handleChange} /></div>
          <div className="space-y-2"><Label htmlFor="postal_code">PLZ *</Label><Input id="postal_code" name="postal_code" required value={formData.postal_code} onChange={handleChange} /></div>
          <div className="space-y-2"><Label htmlFor="city">Ort *</Label><Input id="city" name="city" required value={formData.city} onChange={handleChange} /></div>
          <div className="space-y-2"><Label htmlFor="email">E-Mail *</Label><Input id="email" name="email" type="email" required value={formData.email} onChange={handleChange} /></div>
          <div className="space-y-2"><Label htmlFor="phone">Telefon</Label><Input id="phone" name="phone" value={formData.phone} onChange={handleChange} /></div>
        </div>
      </div>
      <div className="flex justify-end space-x-4">
        <button type="submit" disabled={isSaving} className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-[hsl(var(--accent-green))] text-white font-bold transition-colors disabled:opacity-50">
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}<span>Speichern</span>
        </button>
      </div>
    </form>
  );
};
export default ImpressumTab;