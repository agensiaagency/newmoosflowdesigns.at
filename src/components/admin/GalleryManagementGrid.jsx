import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical, Edit2, Eye, EyeOff, Loader2, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import EditImageModal from './EditImageModal';
import { useAdminSession } from '@/hooks/useAdminSession';
import { useToast } from '@/hooks/use-toast';
import { getSupabaseClient } from '@/lib/supabaseClient';

const GalleryManagementGrid = ({ images, loading, onReorder, selectedIds, setSelectedIds, onUpdateImage, onDeleteImage }) => {
  const { isLoggedIn } = useAdminSession();
  const { toast } = useToast();
  const [editingImage, setEditingImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const client = getSupabaseClient();

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    if (!client) {
      toast({ description: 'Datenbankverbindung nicht bereit. Änderungen können nicht gespeichert werden.', variant: 'destructive' });
      return;
    }
    const items = Array.from(images);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    onReorder(items);
  };

  const handleToggleVisibility = async (img) => {
    if (!client) {
      toast({ description: 'Aktion fehlgeschlagen: Supabase Client nicht initialisiert.', variant: 'destructive' });
      return;
    }
    if (!isLoggedIn) {
      toast({ description: 'Sitzung abgelaufen.', variant: 'destructive' });
      return;
    }
    setIsProcessing(true);
    try {
      await onUpdateImage(img.id, { visible: !img.visible });
    } catch (err) {
      toast({ description: 'Fehler beim Ändern der Sichtbarkeit.', variant: 'destructive' });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!client && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center text-red-500">
        <AlertTriangle className="w-12 h-12 mb-4" />
        <h3 className="text-xl font-bold mb-2">Datenbankverbindung fehlt</h3>
        <p className="max-w-md mx-auto text-sm text-[var(--text-secondary)]">Bitte prüfen Sie Ihre Supabase Environment Variables in den Horizons Einstellungen.</p>
      </div>
    );
  }

  if (loading || isProcessing) return <div className="py-24 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--accent-green))]" /></div>;

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <ImageIcon className="w-16 h-16 text-[var(--input-border)] mb-4" />
        <h3 className="text-xl font-serif text-[var(--text-primary)]">Keine Bilder gefunden</h3>
        <p className="text-[var(--text-secondary)] mt-2">Laden Sie Ihre ersten Fotos hoch, um sie hier zu verwalten.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="gallery" direction="horizontal">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-5">
              {images.map((img, index) => (
                <Draggable key={img.id} draggableId={img.id} index={index}>
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.draggableProps} className={`relative group bg-[var(--bg-primary)] rounded-2xl border-2 overflow-hidden transition-all ${selectedIds.includes(img.id) ? 'border-[hsl(var(--accent-green))] shadow-md' : 'border-[var(--input-border)] hover:border-gray-300'}`}>
                      <div {...provided.dragHandleProps} className="absolute top-2 left-2 z-20 bg-black/60 p-1.5 rounded-lg text-white opacity-0 group-hover:opacity-100 backdrop-blur-sm transition-opacity cursor-grab active:cursor-grabbing">
                        <GripVertical className="w-4 h-4" />
                      </div>
                      
                      {!img.visible && (
                        <div className="absolute top-2 right-2 z-20 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm">
                          Entwurf
                        </div>
                      )}

                      <div className="aspect-[4/3] relative cursor-pointer group/image" onClick={() => setSelectedIds(prev => prev.includes(img.id) ? prev.filter(id => id !== img.id) : [...prev, img.id])}>
                        <img src={img.url} alt={img.title || img.alt_text || 'Galerie Bild'} className="w-full h-full object-cover transition-transform duration-500 group-hover/image:scale-105" />
                        
                        {selectedIds.includes(img.id) && (
                          <div className="absolute inset-0 bg-[hsl(var(--accent-green))]/20 ring-4 ring-inset ring-[hsl(var(--accent-green))] transition-all" />
                        )}
                        
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/image:opacity-100 flex items-center justify-center gap-3 transition-opacity backdrop-blur-[2px]">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingImage(img); }} 
                            className="bg-white hover:bg-gray-100 text-gray-900 p-2.5 rounded-full transform hover:scale-110 transition-all shadow-lg"
                            title="Bearbeiten"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleToggleVisibility(img); }} 
                            className={`${img.visible ? 'bg-amber-500 hover:bg-amber-600' : 'bg-[hsl(var(--accent-green))] hover:bg-[hsl(var(--accent-green))]/90'} text-white p-2.5 rounded-full transform hover:scale-110 transition-all shadow-lg`}
                            title={img.visible ? "Verstecken" : "Veröffentlichen"}
                          >
                            {img.visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      
                      {/* Compact Meta Bar */}
                      <div className="p-2.5 bg-[var(--bg-secondary)] border-t border-[var(--input-border)] flex items-center justify-between">
                        <span className="text-xs font-medium text-[var(--text-secondary)] truncate flex-1" title={img.title || img.filename}>
                          {img.title || img.category}
                        </span>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
      <EditImageModal image={editingImage} isOpen={!!editingImage} onClose={() => setEditingImage(null)} onSave={onUpdateImage} onDelete={onDeleteImage} />
    </div>
  );
};
export default GalleryManagementGrid;