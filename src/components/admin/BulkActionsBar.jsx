import React, { useState } from 'react';
import { Trash2, Eye, EyeOff, FolderEdit, CheckSquare } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

const CATEGORIES = [
  "galerie", "Rentiermoos", "Flachmoos", "Kugelmoos", "Mini Kugelmoos", 
  "Provence Moos", "Farnmoos", "Flechten Kugelmoos"
];

const BulkActionsBar = ({ selectedIds, images, onDeselectAll, onSelectAll, onBulkDelete, onBulkCategory, onBulkVisibility }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCategorySelect, setShowCategorySelect] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('galerie');
  const { toast } = useToast();

  if (selectedIds.length === 0) return null;

  const handleBulkDelete = async () => {
    const imagesToDelete = images.filter(img => selectedIds.includes(img.id));
    await onBulkDelete(imagesToDelete);
    setShowDeleteConfirm(false);
    onDeselectAll();
  };

  const handleCategoryChange = async () => {
    await onBulkCategory(selectedIds, selectedCategory);
    setShowCategorySelect(false);
    onDeselectAll();
  };

  const handleVisibility = async (visible) => {
    await onBulkVisibility(selectedIds, visible);
    onDeselectAll();
  };

  const allSelected = selectedIds.length === images.length && images.length > 0;

  return (
    <>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[var(--bg-primary)] border border-[var(--input-border)] shadow-2xl rounded-full px-6 py-3 flex items-center space-x-6 animate-in slide-in-from-bottom-10 fade-in duration-300">
        
        <div className="flex items-center space-x-3 pr-4 border-r border-[var(--input-border)]">
          <button 
            onClick={allSelected ? onDeselectAll : onSelectAll}
            className="flex items-center space-x-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[hsl(var(--accent-green))] transition-colors"
          >
            <CheckSquare className={`w-5 h-5 ${allSelected ? 'text-[hsl(var(--accent-green))]' : ''}`} />
            <span className="hidden sm:inline">{allSelected ? 'Alle abwählen' : 'Alle auswählen'}</span>
          </button>
          <span className="bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm font-bold px-3 py-1 rounded-full">
            {selectedIds.length} markiert
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button 
            onClick={() => handleVisibility(true)}
            className="p-2 text-[var(--text-secondary)] hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-full transition-colors"
            title="Veröffentlichen"
          >
            <Eye className="w-5 h-5" />
          </button>
          <button 
            onClick={() => handleVisibility(false)}
            className="p-2 text-[var(--text-secondary)] hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-full transition-colors"
            title="Als Entwurf markieren"
          >
            <EyeOff className="w-5 h-5" />
          </button>
          <div className="w-px h-6 bg-[var(--input-border)] mx-2"></div>
          <button 
            onClick={() => setShowCategorySelect(true)}
            className="p-2 text-[var(--text-secondary)] hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors"
            title="Kategorie ändern"
          >
            <FolderEdit className="w-5 h-5" />
          </button>
          <div className="w-px h-6 bg-[var(--input-border)] mx-2"></div>
          <button 
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
            title="Löschen"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogTitle className="text-red-500 flex items-center"><Trash2 className="mr-2 w-5 h-5" /> Bulk Delete</DialogTitle>
          <DialogDescription>
            Möchten Sie wirklich {selectedIds.length} Bilder unwiderruflich löschen?
          </DialogDescription>
          <DialogFooter className="flex justify-end gap-2 mt-4">
             <button onClick={() => setShowDeleteConfirm(false)} className="px-4 py-2 border border-[var(--input-border)] rounded-md text-sm text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]">Abbrechen</button>
             <button onClick={handleBulkDelete} className="px-4 py-2 bg-red-500 text-white rounded-md text-sm hover:bg-red-600 transition-colors">Löschen</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Category Change Modal */}
      <Dialog open={showCategorySelect} onOpenChange={setShowCategorySelect}>
        <DialogContent className="sm:max-w-md">
          <DialogTitle className="flex items-center"><FolderEdit className="mr-2 w-5 h-5" /> Kategorie ändern</DialogTitle>
          <div className="py-4">
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Neue Kategorie für {selectedIds.length} Bilder:</label>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-[var(--input-border)] rounded-lg bg-[var(--bg-primary)] text-[var(--text-primary)]"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <DialogFooter className="flex justify-end gap-2 mt-4">
             <button onClick={() => setShowCategorySelect(false)} className="px-4 py-2 border border-[var(--input-border)] rounded-md text-sm text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]">Abbrechen</button>
             <button onClick={handleCategoryChange} className="px-4 py-2 bg-[hsl(var(--accent-green))] text-white rounded-md text-sm hover:bg-[hsl(var(--accent-green))]/90 transition-colors">Kategorie zuweisen</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BulkActionsBar;