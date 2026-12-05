/**
 * Re-encodes an image File through an offscreen canvas so EXIF metadata
 * (GPS coordinates, device model, timestamps) is stripped before storing in memory.
 */
export async function processImageSafely(file, maxDimension = 1600) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('INVALID_TYPE');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('LOAD_FAILED'));
      el.src = objectUrl;
    });

    let { width, height } = img;
    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(outputType, 0.85);

    return {
      id: `img-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      name: file.name,
      dataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
