const DB_NAME = 'knitpet_media_v1';
const DB_VERSION = 1;
const STORE_PHOTOS = 'photos';
const STORE_PDFS = 'pdfs';
const STORE_ANNOTATIONS = 'annotations';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS);
      }
      if (!db.objectStoreNames.contains(STORE_PDFS)) {
        db.createObjectStore(STORE_PDFS);
      }
      if (!db.objectStoreNames.contains(STORE_ANNOTATIONS)) {
        db.createObjectStore(STORE_ANNOTATIONS);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function putItem<T>(store: string, key: string, value: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getItem<T>(store: string, key: string): Promise<T | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function deleteItem(store: string, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Photos stored as compressed data URLs
export const savePhoto = (id: string, dataUrl: string) => putItem(STORE_PHOTOS, id, dataUrl);
export const getPhoto = (id: string) => getItem<string>(STORE_PHOTOS, id);
export const deletePhoto = (id: string) => deleteItem(STORE_PHOTOS, id);

// PDFs & chart images stored as ArrayBuffer
export const savePdfBinary = (id: string, data: ArrayBuffer) => putItem(STORE_PDFS, id, data);
export const getPdfBinary = (id: string) => getItem<ArrayBuffer>(STORE_PDFS, id);
export const deletePdfBinary = (id: string) => deleteItem(STORE_PDFS, id);

// Drawing overlays stored as PNG data URLs keyed by `${patternId}:p${page}`
export const saveAnnotation = (key: string, dataUrl: string) => putItem(STORE_ANNOTATIONS, key, dataUrl);
export const getAnnotation = (key: string) => getItem<string>(STORE_ANNOTATIONS, key);
export const deleteAnnotation = (key: string) => deleteItem(STORE_ANNOTATIONS, key);

export async function clearAllMedia(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(
      [STORE_PHOTOS, STORE_PDFS, STORE_ANNOTATIONS],
      'readwrite'
    );
    tx.objectStore(STORE_PHOTOS).clear();
    tx.objectStore(STORE_PDFS).clear();
    tx.objectStore(STORE_ANNOTATIONS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export function compressImageFile(file: File, maxDimension = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
