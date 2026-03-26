import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { 
  LogOut, 
  Image as ImageIcon, 
  Upload, 
  CheckCircle, 
  ListPlus, 
  ShieldCheck, 
  Settings, 
  ShieldAlert, 
  Loader2, 
  RefreshCw, 
  Database, 
  MessageCircle, 
  Sliders, 
  FileText, 
  MessageSquare,
  Search
} from 'lucide-react';
import { updateLastActivity, destroySession } from '@/lib/sessionManager';
import { logAdminAction } from '@/lib/adminLogger';
import { validateRLSConfiguration } from '@/lib/supabaseRLSValidator';
import { getSupabaseClient } from '@/lib/supabaseClient';

// Modular Components
import { useGalleryManagement } from '@/hooks/useGalleryManagement';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import BulkUploadZone from '@/components/admin/BulkUploadZone';
import GalleryManagementGrid from '@/components/admin/GalleryManagementGrid';
import BulkActionsBar from '@/components/admin/BulkActionsBar';
import ImpressumTab from '@/components/admin/ImpressumTab';
import SiteSettingsTab from '@/components/admin/SiteSettingsTab';
import FeedbackTab from '@/components/admin/FeedbackTab';
import SEOTab from '@/components/admin/SEOTab';
import { ContentTab } from '@/components/admin/ContentTab';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const adminRoute = import.meta.env.VITE_ADMIN_ROUTE || '/mfd-studio';
  const [isInitializing, setIsInitializing] = useState(true);
  const [dbConnected, setDbConnected] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Gallery & Settings Hooks
  const {
    images,
    loading,
    fetchAllImages,
    updateSortOrder,
    updateImageMetadata,
    deleteImage,
    bulkUpdateCategory,
    bulkUpdateVisibility,
    bulkDelete
  } = useGalleryManagement();

  const { settings } = useSiteSettings();

  const [selectedIds, setSelectedIds] = useState([]);
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);
  const [showUploadZone, setShowUploadZone] = useState(false);
  const [activeTab, setActiveTab] = useState('gallery'); // gallery, seo, content, settings, impressum, feedback
  
  // RLS Test State
  const [showRlsModal, setShowRlsModal] = useState(false);
  const [rlsResults, setRlsResults] = useState(null);
  const [isTestingRls, setIsTestingRls] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let subscription = null;

    const verifyAuth = async () => {
      console.log('🔄 [AdminDashboard] Checking Supabase connection...');
      const client = getSupabaseClient();
      
      if (!client) {
        console.warn('⚠️ [AdminDashboard] Supabase client missing. Dashboard features may be limited.');
        if (isMounted) {
          setDbConnected(false);
          setIsInitializing(false);
        }
        return;
      }

      setDbConnected(true);
      try {
        const { data: { session }, error } = await client.auth.getSession();
        
        if (error) console.error('Session check error:', error);

        if (isMounted) {
          if (!session) {
            console.warn('❌ [AdminDashboard] No active session found, redirecting to login...');
            navigate(`${adminRoute}`);
            return;
          }
          console.log('✅ [AdminDashboard] Authenticated as:', session.user?.email);
          fetchAllImages();
        }
        
        setIsInitializing(false);

        // Listen for auth state changes
        const { data } = client.auth.onAuthStateChange((event, session) => {
          if (isMounted && (event === 'SIGNED_OUT' || !session)) {
            navigate(`${adminRoute}`);
          }
        });
        subscription = data.subscription;

      } catch (err) {
        console.error('Unexpected error checking session:', err);
        setIsInitializing(false);
      }
    };

    verifyAuth();
    
    let activityInterval;
    const trackActivity = () => updateLastActivity();
    
    window.addEventListener('mousemove', trackActivity);
    window.addEventListener('keydown', trackActivity);

    activityInterval = setInterval(() => {
      const lastActivity = parseInt(localStorage.getItem('mfd_last_activity') || '0');
      const now = Date.now();
      const timeout = parseInt(import.meta.env.VITE_SESSION_TIMEOUT || 1800000); 
      const warningTime = timeout - 300000; 

      if (now - lastActivity > timeout) {
        handleAutoLogout();
      } else if (now - lastActivity > warningTime) {
        setShowTimeoutWarning(true);
      } else {
        setShowTimeoutWarning(false);
      }
    }, 60000);

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
      clearInterval(activityInterval);
      window.removeEventListener('mousemove', trackActivity);
      window.removeEventListener('keydown', trackActivity);
    };
  }, [fetchAllImages, navigate, adminRoute]);

  useEffect(() => {
    let isMounted = true;
    const fetchUnreadCount = async () => {
      const client = getSupabaseClient();
      if (!client) return;
      const { count } = await client
        .from('contact_messages')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false);
      if (isMounted && count !== null) {
        setUnreadCount(count);
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleAutoLogout = async () => {
    await logAdminAction('logout_auto', 'System');
    destroySession();
    const client = getSupabaseClient();
    if (client) await client.auth.signOut();
    navigate(`${adminRoute}`);
  };

  const handleLogout = async () => {
    await logAdminAction('logout_manual', 'User');
    destroySession();
    const client = getSupabaseClient();
    if (client) await client.auth.signOut();
    navigate(`${adminRoute}`);
  };

  const handleSelectAll = () => {
    setSelectedIds(images.map(img => img.id));
  };

  const handleTestRLS = async () => {
    setIsTestingRls(true);
    setRlsResults(null);
    const results = await validateRLSConfiguration();
    setRlsResults(results);
    setIsTestingRls(false);
    
    if (results.overall) {
      toast({ title: 'Erfolg', description: 'Alle RLS Policies sind korrekt konfiguriert.' });
    } else {
      toast({ title: 'Fehler', description: 'Es wurden Probleme mit den RLS Policies gefunden.', variant: 'destructive' });
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[var(--bg-secondary)] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-[hsl(var(--accent-green))]" />
        <p className="text-gray-500 font-medium">Lade Dashboard...</p>
      </div>
    );
  }

  // Stats
  const publishedCount = images.filter(img => img.visible).length;
  const draftCount = images.filter(img => !img.visible).length;
  const totalCount = images.length;
  const storageUsedPercent = totalCount > 0 ? Math.min(Math.round((totalCount / 500) * 100), 100) : 0; 
  
  const logoUrl = settings?.logo_url || "https://horizons-cdn.hostinger.com/3add0ce0-2a67-4ff0-a85e-412b1b6ceb1d/1d24512a885acdc074cfa49db5be9b9b.png";

  return (
    <>
      <Helmet>
        <title>Studio Management | Moos Flow Designs</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* RLS Test Modal */}
      <Dialog open={showRlsModal} onOpenChange={setShowRlsModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-500" />
            Supabase RLS Policy Test
          </DialogTitle>
          <DialogDescription>
            Überprüft die Row Level Security (RLS) Konfiguration für Storage und Datenbank.
          </DialogDescription>
          
          <div className="mt-4 space-y-4">
            {isTestingRls ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--accent-green))] mb-4" />
                <p>Prüfe Berechtigungen...</p>
              </div>
            ) : rlsResults ? (
              <div className="space-y-3">
                {Object.entries(rlsResults).filter(([k]) => k !== 'overall').map(([key, data]) => (
                  <div key={key} className={`p-3 rounded-lg border flex items-start gap-3 ${data.status === 'success' ? 'bg-green-50 border-green-200 dark:bg-green-900/20' : data.status === 'error' ? 'bg-red-50 border-red-200 dark:bg-red-900/20' : 'bg-gray-50 border-gray-200 dark:bg-gray-800'}`}>
                    {data.status === 'success' ? <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" /> : 
                     data.status === 'error' ? <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" /> :
                     <div className="w-5 h-5 rounded-full border-2 border-gray-400 mt-0.5 flex-shrink-0"></div>}
                    <div>
                      <h4 className="font-bold capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{data.message}</p>
                    </div>
                  </div>
                ))}
                
                <div className={`p-4 rounded-xl border mt-6 font-bold flex items-center justify-between ${rlsResults.overall ? 'bg-green-100 text-green-800 border-green-300' : 'bg-red-100 text-red-800 border-red-300'}`}>
                  <span>Gesamtstatus:</span>
                  <span>{rlsResults.overall ? 'Erfolgreich - Uploads möglich' : 'Fehlgeschlagen - Uploads blockiert'}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">Klicken Sie auf "Test starten" um zu beginnen.</div>
            )}
          </div>

          <DialogFooter className="mt-6 flex justify-between sm:justify-between">
             <button onClick={() => setShowRlsModal(false)} className="px-4 py-2 border rounded-md text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Schließen</button>
             <button onClick={handleTestRLS} disabled={isTestingRls} className="px-4 py-2 bg-[hsl(var(--accent-green))] text-white rounded-md text-sm hover:bg-[hsl(var(--accent-green))]/90 transition-colors flex items-center gap-2">
               {isTestingRls ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
               Test {rlsResults ? 'wiederholen' : 'starten'}
             </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Timeout Warning Modal */}
      <Dialog open={showTimeoutWarning} onOpenChange={setShowTimeoutWarning}>
        <DialogContent className="sm:max-w-md">
          <DialogTitle>Sitzung läuft ab</DialogTitle>
          <DialogDescription>
            Ihre Sitzung läuft aufgrund von Inaktivität in weniger als 5 Minuten ab. Bitte klicken Sie, um angemeldet zu bleiben.
          </DialogDescription>
          <DialogFooter className="flex justify-end mt-4 gap-2">
             <button onClick={handleLogout} className="px-4 py-2 border rounded-md text-sm text-red-600 hover:bg-red-50 transition-colors">Abmelden</button>
             <button onClick={() => { updateLastActivity(); setShowTimeoutWarning(false); }} className="px-4 py-2 bg-[hsl(var(--accent-green))] text-white rounded-md text-sm hover:bg-[hsl(var(--accent-green))]/90 transition-colors">Sitzung verlängern</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="min-h-screen bg-[var(--bg-secondary)] text-[var(--text-primary)] pb-32">
        {/* Header */}
        <header className="bg-[var(--bg-primary)] border-b border-[var(--input-border)] sticky top-0 z-40 shadow-sm">
          <div className="container mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-[var(--bg-secondary)] p-2 rounded-lg border border-[var(--input-border)]">
                 <img src={logoUrl} alt="Logo" className="h-8 object-contain" />
              </div>
              <div>
                <h1 className="font-serif font-bold text-lg leading-tight hidden sm:block text-[var(--text-primary)]">Moos Flow Design</h1>
                <span className="text-xs font-bold uppercase tracking-wider text-[hsl(var(--accent-green))] bg-[hsl(var(--accent-green))]/10 px-2 py-0.5 rounded-full">Studio</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => { setShowRlsModal(true); if(!rlsResults) handleTestRLS(); }}
                className="hidden md:flex items-center space-x-2 bg-[var(--bg-secondary)] hover:bg-gray-100 dark:hover:bg-gray-800 text-[var(--text-primary)] px-4 py-2.5 rounded-xl text-sm font-bold transition-all border border-[var(--input-border)]"
                title="RLS Policies testen"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>RLS Test</span>
              </button>

              <button 
                onClick={() => { setActiveTab('gallery'); setShowUploadZone(!showUploadZone); }}
                className="hidden md:flex items-center space-x-2 bg-[hsl(var(--accent-green))] hover:bg-[hsl(var(--accent-green))]/90 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm hover:shadow-md"
              >
                <Upload className="w-4 h-4" />
                <span>Fotos hochladen</span>
              </button>
              
              <div className="h-8 w-px bg-[var(--input-border)] hidden sm:block mx-1"></div>

              <button onClick={handleLogout} className="flex items-center space-x-2 text-[var(--text-secondary)] hover:text-red-500 transition-colors bg-[var(--bg-secondary)] px-4 py-2.5 rounded-xl border border-[var(--input-border)] hover:border-red-200">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline text-sm font-bold">Abmelden</span>
              </button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 sm:px-6 py-8 max-w-7xl animate-in fade-in duration-500">
          
          {!dbConnected && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-4 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
              <Database className="w-6 h-6 flex-shrink-0" />
              <div>
                <h3 className="font-bold">Keine Datenbankverbindung</h3>
                <p className="text-sm">Die Verbindung zu Supabase konnte nicht hergestellt werden. Bitte überprüfen Sie Ihre Environment Variables.</p>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex space-x-2 mb-8 border-b border-[var(--input-border)] overflow-x-auto hide-scrollbar">
            <button
              onClick={() => setActiveTab('gallery')}
              className={`px-4 sm:px-6 py-3 font-medium text-sm flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'gallery' ? 'border-[hsl(var(--accent-green))] text-[hsl(var(--accent-green))]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Galerie verwalten</span>
            </button>
            <button
              onClick={() => setActiveTab('seo')}
              className={`px-4 sm:px-6 py-3 font-medium text-sm flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'seo' ? 'border-[hsl(var(--accent-green))] text-[hsl(var(--accent-green))]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              <Search className="w-4 h-4" />
              <span>SEO & Meta</span>
            </button>
            <button
              onClick={() => setActiveTab('content')}
              className={`px-4 sm:px-6 py-3 font-medium text-sm flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'content' ? 'border-[hsl(var(--accent-green))] text-[hsl(var(--accent-green))]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              <FileText className="w-4 h-4" />
              <span>Inhalte</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 sm:px-6 py-3 font-medium text-sm flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap relative ${activeTab === 'settings' ? 'border-[hsl(var(--accent-green))] text-[hsl(var(--accent-green))]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              <Settings className="w-4 h-4" />
              <span>Einstellungen</span>
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('impressum')}
              className={`px-4 sm:px-6 py-3 font-medium text-sm flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'impressum' ? 'border-[hsl(var(--accent-green))] text-[hsl(var(--accent-green))]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              <FileText className="w-4 h-4" />
              <span>Impressum & Daten</span>
            </button>
            <button
              onClick={() => setActiveTab('feedback')}
              className={`px-4 sm:px-6 py-3 font-medium text-sm flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'feedback' ? 'border-[hsl(var(--accent-green))] text-[hsl(var(--accent-green))]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Feedback</span>
            </button>
          </div>

          {activeTab === 'gallery' && (
            <div className="animate-in fade-in duration-300">
              {/* Top Dashboard Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-[var(--bg-primary)] p-6 rounded-3xl border border-[var(--input-border)] shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-[var(--text-secondary)]">Gesamt Fotos</h3>
                    <ImageIcon className="w-5 h-5 text-blue-500" />
                  </div>
                  <p className="text-4xl font-serif font-bold text-[var(--text-primary)]">{loading ? '-' : totalCount}</p>
                </div>
                
                <div className="bg-[var(--bg-primary)] p-6 rounded-3xl border border-[var(--input-border)] shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-[var(--text-secondary)]">Veröffentlicht</h3>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  </div>
                  <p className="text-4xl font-serif font-bold text-green-600">{loading ? '-' : publishedCount}</p>
                </div>
                
                <div className="bg-[var(--bg-primary)] p-6 rounded-3xl border border-[var(--input-border)] shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-[var(--text-secondary)]">Entwürfe</h3>
                    <ListPlus className="w-5 h-5 text-amber-500" />
                  </div>
                  <p className="text-4xl font-serif font-bold text-amber-600">{loading ? '-' : draftCount}</p>
                </div>

                <div className="bg-[var(--bg-primary)] p-6 rounded-3xl border border-[var(--input-border)] shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-[var(--text-secondary)]">Speicherplatz</h3>
                    <ShieldCheck className="w-5 h-5 text-[hsl(var(--accent-green))]" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1 font-bold">
                      <span>Belegt</span>
                      <span className="text-[hsl(var(--accent-green))]">{storageUsedPercent}%</span>
                    </div>
                    <div className="w-full bg-[var(--bg-secondary)] rounded-full h-2.5 border border-[var(--input-border)]/50">
                      <div className="bg-[hsl(var(--accent-green))] h-2.5 rounded-full" style={{ width: `${storageUsedPercent}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Action Buttons */}
              <div className="md:hidden flex gap-2 mb-6">
                 <button 
                  onClick={() => setShowRlsModal(true)}
                  className="flex-1 flex items-center justify-center space-x-2 bg-[var(--bg-secondary)] border border-[var(--input-border)] text-[var(--text-primary)] px-4 py-4 rounded-2xl font-bold transition-all shadow-sm"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>RLS Test</span>
                </button>
                <button 
                  onClick={() => setShowUploadZone(!showUploadZone)}
                  className="flex-1 flex items-center justify-center space-x-2 bg-[hsl(var(--accent-green))] text-white px-4 py-4 rounded-2xl font-bold transition-all shadow-md"
                >
                  <Upload className="w-5 h-5" />
                  <span>Hochladen</span>
                </button>
              </div>

              {/* Upload Zone */}
              {showUploadZone && (
                <div className="animate-in slide-in-from-top-4 fade-in duration-300">
                  <BulkUploadZone onUploadSuccess={() => {
                    fetchAllImages();
                    setShowUploadZone(false);
                  }} />
                </div>
              )}

              {/* Main Grid Manager */}
              <div className="bg-[var(--bg-primary)] p-2 sm:p-6 rounded-3xl shadow-sm border border-[var(--input-border)] min-h-[500px]">
                <GalleryManagementGrid 
                  images={images}
                  loading={loading}
                  onReorder={updateSortOrder}
                  selectedIds={selectedIds}
                  setSelectedIds={setSelectedIds}
                  onUpdateImage={updateImageMetadata}
                  onDeleteImage={deleteImage}
                />
              </div>

              {/* Floating Bulk Actions Bar */}
              <BulkActionsBar 
                selectedIds={selectedIds}
                images={images}
                onDeselectAll={() => setSelectedIds([])}
                onSelectAll={handleSelectAll}
                onBulkDelete={bulkDelete}
                onBulkCategory={bulkUpdateCategory}
                onBulkVisibility={bulkUpdateVisibility}
              />
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="animate-in fade-in duration-300">
              <SEOTab />
            </div>
          )}

          {activeTab === 'content' && (
            <div className="animate-in fade-in duration-300">
              <ContentTab />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-in fade-in duration-300">
              <SiteSettingsTab onUnreadCountChange={setUnreadCount} />
            </div>
          )}

          {activeTab === 'impressum' && (
            <div className="animate-in fade-in duration-300">
              <ImpressumTab />
            </div>
          )}

          {activeTab === 'feedback' && (
            <div className="animate-in fade-in duration-300">
              <FeedbackTab />
            </div>
          )}

        </main>
      </div>
    </>
  );
};

export default AdminDashboard;