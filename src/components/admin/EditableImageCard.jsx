import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { mossData } from '@/data/mossData';

const EditableImageCard = ({ fileData, onUpdate, onRemove, isUploading }) => {
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    const url = URL.createObjectURL(fileData.file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [fileData.file]);

  const handleChange = (field, value) => {
    onUpdate(fileData.id, { [field]: value });
  };

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--input-border)] rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row gap-4 relative">
      {!isUploading && fileData.status !== 'success' && (
        <button 
          onClick={() => onRemove(fileData.id)}
          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full z-10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="md:w-1/3 h-48 md:h-auto bg-gray-100 dark:bg-gray-800 relative">
        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
        {isUploading && fileData.status === 'uploading' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
            <Loader2 className="w-8 h-8 animate-spin text-white" />
          </div>
        )}
        {fileData.status === 'success' && (
          <div className="absolute inset-0 bg-green-500/20 border-4 border-green-500 flex items-center justify-center">
            <span className="bg-green-500 text-white px-3 py-1 rounded-full font-bold text-sm">Hochgeladen</span>
          </div>
        )}
        {fileData.status === 'error' && (
          <div className="absolute inset-0 bg-red-500/20 border-4 border-red-500 flex items-center justify-center">
            <span className="bg-red-500 text-white px-3 py-1 rounded-full font-bold text-sm">Fehler</span>
          </div>
        )}
      </div>

      <div className="md:w-2/3 p-4 flex flex-col gap-3">
        {fileData.errorMessage && (
          <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg">
            {fileData.errorMessage}
          </div>
        )}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Kategorie</label>
            <select 
              value={fileData.metadata.category} 
              onChange={(e) => handleChange('category', e.target.value)}
              disabled={isUploading || fileData.status === 'success'}
              className="w-full p-2 text-sm border border-[var(--input-border)] rounded-lg bg-[var(--input-bg)] text-[var(--text-primary)]"
            >
              <option value="galerie">Allgemeine Galerie</option>
              {mossData.map(moss => (
                <option key={moss.id} value={moss.name}>{moss.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Status</label>
            <div className="flex gap-2">
              <label className="flex items-center gap-1 text-sm">
                <input 
                  type="radio" 
                  name={`status-${fileData.id}`} 
                  value="published"
                  checked={fileData.metadata.status === 'published'}
                  onChange={() => handleChange('status', 'published')}
                  disabled={isUploading || fileData.status === 'success'}
                /> 
                Veröffentlicht
              </label>
              <label className="flex items-center gap-1 text-sm">
                <input 
                  type="radio" 
                  name={`status-${fileData.id}`} 
                  value="draft"
                  checked={fileData.metadata.status === 'draft'}
                  onChange={() => handleChange('status', 'draft')}
                  disabled={isUploading || fileData.status === 'success'}
                /> 
                Entwurf
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Titel / Alt-Text</label>
          <input 
            type="text" 
            value={fileData.metadata.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="z.B. Moosbild mit Rentiermoos"
            disabled={isUploading || fileData.status === 'success'}
            className="w-full p-2 text-sm border border-[var(--input-border)] rounded-lg bg-[var(--input-bg)] text-[var(--text-primary)] placeholder:text-gray-400"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Beschreibung (Optional)</label>
          <textarea 
            value={fileData.metadata.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Details zum Bild..."
            disabled={isUploading || fileData.status === 'success'}
            rows={2}
            className="w-full p-2 text-sm border border-[var(--input-border)] rounded-lg bg-[var(--input-bg)] text-[var(--text-primary)] placeholder:text-gray-400 resize-none"
          />
        </div>
      </div>
    </div>
  );
};

export default EditableImageCard;