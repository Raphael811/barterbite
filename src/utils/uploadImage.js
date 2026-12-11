import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../firebase';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Uploads to `folder/{ownerId}/{timestamp}-{filename}` and returns the download URL.
export const uploadImage = async (file, ownerId, folder = 'products') => {
  if (!file) return null;
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Image is larger than 5 MB.');
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');

  const path = `${folder}/${ownerId}/${Date.now()}-${file.name}`;
  const snapshot = await uploadBytes(ref(storage, path), file);
  return getDownloadURL(snapshot.ref);
};
