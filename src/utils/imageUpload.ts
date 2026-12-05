export interface CompressImageOptions {
  maxDimension?: number;
  quality?: number;
  preserveTransparency?: boolean;
  maxChars?: number;
}

export function isDataUrl(src?: string): boolean {
  return Boolean(src && src.startsWith('data:image/'));
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Compresses any device photo (camera or gallery) into a compact Data URL
 * suitable for localStorage persistence and Firestore document limits.
 */
export async function compressImageFile(
  file: File,
  options: CompressImageOptions = {},
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, or WebP).');
  }

  const maxDimension = options.maxDimension ?? 720;
  const initialQuality = options.quality ?? 0.76;
  const maxChars = options.maxChars ?? 160_000;
  const preserveTransparency =
    Boolean(options.preserveTransparency) &&
    (file.type === 'image/png' || file.type === 'image/webp');

  const img = await loadImageFromFile(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error('Image has invalid dimensions.');
  }

  const scale = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas image processing is unavailable in this browser.');
  }

  if (!preserveTransparency) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  if (preserveTransparency) {
    const webpAttempt = canvas.toDataURL('image/webp', initialQuality);
    if (webpAttempt.startsWith('data:image/webp') && webpAttempt.length <= maxChars) {
      return webpAttempt;
    }
    const pngAttempt = canvas.toDataURL('image/png');
    if (pngAttempt.length <= maxChars) {
      return pngAttempt;
    }
  }

  let quality = initialQuality;
  let result = canvas.toDataURL('image/jpeg', quality);

  while (result.length > maxChars && quality > 0.42) {
    quality -= 0.12;
    result = canvas.toDataURL('image/jpeg', quality);
  }

  if (result.length > maxChars) {
    // Downscale once more if image is still dense
    const shrinkScale = 0.7;
    const smallCanvas = document.createElement('canvas');
    smallCanvas.width = Math.max(1, Math.round(targetWidth * shrinkScale));
    smallCanvas.height = Math.max(1, Math.round(targetHeight * shrinkScale));
    const smallCtx = smallCanvas.getContext('2d');
    if (smallCtx) {
      smallCtx.fillStyle = '#ffffff';
      smallCtx.fillRect(0, 0, smallCanvas.width, smallCanvas.height);
      smallCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
      result = smallCanvas.toDataURL('image/jpeg', 0.68);
    }
  }

  return result;
}
