import { MAX_IMAGE_BYTES, MAX_IMAGE_MB } from './constants';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export function validateImageFile(file) {
  if (!file) return 'Please choose an image file.';
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Please choose a PNG, JPG, WEBP or GIF image.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `That image is larger than ${MAX_IMAGE_MB} MB. Please choose a smaller file.`;
  }
  return '';
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('The image could not be read.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The image file appears to be damaged.'));
    image.src = src;
  });
}

// Uploaded photos are resized and converted to a compressed JPEG data URL.
// LocalStorage is small, so this keeps saved reports safely within the limit.
export async function compressImageFile(file, maxDimension = 1000) {
  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);

  let { width, height } = image;
  if (width > maxDimension || height > maxDimension) {
    const scale = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.fillStyle = '#f8fafc';
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  let compressed = canvas.toDataURL('image/jpeg', 0.78);
  if (compressed.length > 900000) {
    compressed = canvas.toDataURL('image/jpeg', 0.62);
  }
  return compressed;
}
