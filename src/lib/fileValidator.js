export const validateFile = (file) => {
  const maxFileSize = parseInt(import.meta.env.VITE_MAX_FILE_SIZE || 15728640);
  const allowedMimeTypes = (import.meta.env.VITE_ALLOWED_MIME_TYPES || 'image/jpeg,image/png,image/webp,image/gif').split(',');

  if (!allowedMimeTypes.includes(file.type)) {
    return { valid: false, error: 'Ungültiger Dateityp.' };
  }

  if (file.size > maxFileSize) {
    return { valid: false, error: 'Datei überschreitet die maximale Größe von 15MB.' };
  }

  // Sanitize filename
  let sanitizedName = file.name
    .replace(/[^a-zA-Z0-9.-]/g, '-') // Replace invalid chars with hyphen
    .replace(/\s+/g, '-') // Replace spaces with hyphen
    .replace(/-+/g, '-'); // Remove duplicate hyphens

  // Simple path traversal check (more relevant for backend, but good practice to clean)
  if (sanitizedName.includes('..') || sanitizedName.startsWith('/')) {
     return { valid: false, error: 'Ungültiger Dateiname.' };
  }

  // Prepend timestamp to ensure uniqueness and safe slug
  const ext = sanitizedName.split('.').pop();
  const nameWithoutExt = sanitizedName.substring(0, sanitizedName.lastIndexOf('.'));
  const finalName = `mfd-${Date.now()}-${nameWithoutExt}.${ext}`;

  return { valid: true, sanitizedName: finalName };
};

export const validateBatch = (files) => {
  const maxBatchSize = parseInt(import.meta.env.VITE_MAX_BATCH_SIZE || 209715200);
  const totalSize = Array.from(files).reduce((sum, file) => sum + file.size, 0);

  if (totalSize > maxBatchSize) {
    return { valid: false, error: 'Gesamtgröße der Dateien überschreitet 200MB.' };
  }
  return { valid: true };
};