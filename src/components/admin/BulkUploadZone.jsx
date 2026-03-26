import React, { useState, useRef } from 'react';
import { Upload, X, Check, Loader2, AlertCircle } from 'lucide-react';
import { uploadPhotoToStorage } from '@/lib/uploadPhotoToStorage';
import { useToast } from '@/hooks/use-toast';
import { getSupabaseClient } from '@/lib/supabaseClient';

const BulkUploadZone = ({ onUploadSuccess }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);
  const { toast } = useToast();

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map(file => ({
        file,
        id: Math.random().toString(36).substring(7),
        status: 'pending',
        metadata: {
          title: file.name.split('.')[0],
          description: '',
          category: 'galerie',
          status: 'draft'
        }
      }));
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const updateMetadata = (id, field, value) => {
    setFiles(prev => prev.map(f => 
      f.id === id ? { ...f, metadata: { ...f.metadata, [field]: value } } : f
    ));
  };

  const startUpload = async () => {
    if (files.length === 0) return;
    
    console.log('🔄 [BulkUpload] Checking Supabase client status before upload...');
    const client = getSupabaseClient();
    
    if (!client) {
      console.error('❌ [BulkUpload] Upload aborted: Supabase client is not initialized.');
      toast({
        title: 'Verbindungsfehler',
        description: 'Datenbankverbindung ist nicht bereit. Bitte überprüfen Sie Ihre Supabase Zugangsdaten.',
        variant: 'destructive'
      });
      return;
    }

    setUploading(true);
    let successCount = 0;
    
    for (let i = 0; i < files.length; i++) {
      const currentFile = files[i];
      if (currentFile.status === 'success') continue;
      
      setFiles(prev => prev.map(f => f.id === currentFile.id ? { ...f, status: 'uploading' } : f));
      
      try {
        console.log(`Starting upload for ${currentFile.file.name}...`);
        const result = await uploadPhotoToStorage(currentFile.file, currentFile.metadata);
        
        if (result.success) {
          setFiles(prev => prev.map(f => f.id === currentFile.id ? { ...f, status: 'success' } : f));
          successCount++;
        } else {
          console.error(`Upload error for ${currentFile.file.name}:`, result.error);
          setFiles(prev => prev.map(f => f.id === currentFile.id ? { ...f, status: 'error', error: result.error } : f));
        }
      } catch (err) {
        console.error(`Unexpected upload exception for ${currentFile.file.name}:`, err);
        setFiles(prev => prev.map(f => f.id === currentFile.id ? { ...f, status: 'error', error: err.message } : f));
      }
      
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    
    setUploading(false);
    
    if (successCount > 0) {
      toast({
        title: 'Upload abgeschlossen',
        description: `${successCount} von ${files.length} Dateien erfolgreich hochgeladen.`
      });
      if (successCount === files.length) {
        setTimeout(() => {
          setFiles([]);
          setProgress(0);
          if (onUploadSuccess) onUploadSuccess();
        }, 1500);
      }
    }
  };

  return (
    <div className="bg-[var(--bg-primary)] p-6 rounded-3xl shadow-sm border border-[var(--input-border)] mb-8">
      <div className="mb-6 flex justify-between items-center">
        <h3 className="text-xl font-serif font-bold text-[var(--text-primary)]">Dateien hochladen</h3>
        {files.length > 0 && !uploading && (
          <button 
            onClick={() => setFiles([])}
            className="text-sm text-[var(--text-secondary)] hover:text-red-500 transition-colors"
          >
            Alle entfernen
          </button>
        )}
      </div>

      <div 
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${files.length > 0 ? 'border-[var(--input-border)] bg-[var(--bg-secondary)]' : 'border-[hsl(var(--accent-green))] bg-[hsl(var(--accent-green))]/5 hover:bg-[hsl(var(--accent-green))]/10 cursor-pointer'}`}
        onClick={() => files.length === 0 && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileSelect} 
          className="hidden" 
          multiple 
          accept="image/*"
        />
        
        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 bg-[hsl(var(--accent-green))]/20 text-[hsl(var(--accent-green))] rounded-full flex items-center justify-center">
              <Upload className="w-8 h-8" />
            </div>
            <div>
              <p className="font-bold text-lg">Klicken zum Auswählen oder Dateien hierher ziehen</p>
              <p className="text-[var(--text-secondary)] text-sm mt-1">PNG, JPG, WEBP, GIF (Max 10MB)</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-left">
            <div className="flex justify-between items-center border-b border-[var(--input-border)] pb-2 mb-4">
              <span className="font-bold">{files.length} Dateien ausgewählt</span>
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="text-sm text-[hsl(var(--accent-green))] font-medium disabled:opacity-50"
              >
                + Weitere hinzufügen
              </button>
            </div>
            
            <div className="max-h-60 overflow-y-auto space-y-3 pr-2">
              {files.map(file => (
                <div key={file.id} className="bg-[var(--bg-primary)] p-3 rounded-xl border border-[var(--input-border)] flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {file.file.type.startsWith('image/') ? (
                      <img src={URL.createObjectURL(file.file)} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs">IMG</span>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.file.name}</p>
                    <div className="flex gap-2 mt-1">
                      <select 
                        value={file.metadata.category}
                        onChange={(e) => updateMetadata(file.id, 'category', e.target.value)}
                        disabled={uploading || file.status === 'success'}
                        className="text-xs border border-[var(--input-border)] rounded bg-transparent px-1 py-0.5"
                      >
                        <option value="galerie">Galerie</option>
                        <option value="kugelmoos">Kugelmoos</option>
                        <option value="flachmoos">Flachmoos</option>
                        <option value="waldmoos">Waldmoos</option>
                        <option value="islandmoos">Islandmoos</option>
                      </select>
                      <select 
                        value={file.metadata.status}
                        onChange={(e) => updateMetadata(file.id, 'status', e.target.value)}
                        disabled={uploading || file.status === 'success'}
                        className="text-xs border border-[var(--input-border)] rounded bg-transparent px-1 py-0.5"
                      >
                        <option value="draft">Entwurf</option>
                        <option value="published">Veröffentlicht</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-8 flex justify-center">
                    {file.status === 'pending' && (
                      <button onClick={() => removeFile(file.id)} className="text-gray-400 hover:text-red-500">
                        <X className="w-5 h-5" />
                      </button>
                    )}
                    {file.status === 'uploading' && <Loader2 className="w-5 h-5 animate-spin text-[hsl(var(--accent-green))]" />}
                    {file.status === 'success' && <Check className="w-5 h-5 text-green-500" />}
                    {file.status === 'error' && <AlertCircle className="w-5 h-5 text-red-500" title={file.error} />}
                  </div>
                </div>
              ))}
            </div>
            
            {uploading && (
              <div className="mt-4">
                <div className="w-full bg-[var(--bg-secondary)] rounded-full h-2">
                  <div className="bg-[hsl(var(--accent-green))] h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="text-xs text-center mt-2 text-[var(--text-secondary)]">{progress}% abgeschlossen</p>
              </div>
            )}
            
            <div className="pt-4 flex justify-end">
              <button 
                onClick={startUpload}
                disabled={uploading || files.every(f => f.status === 'success')}
                className="bg-[hsl(var(--accent-green))] text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-[hsl(var(--accent-green))]/90 transition-colors disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Lädt hoch...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Jetzt hochladen</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkUploadZone;