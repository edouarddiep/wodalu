const MAX_DIMENSION = 1280;

export function composeScoreWatermark(file: File, lines: string[]): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const scale = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height));
      const width = Math.round(image.width * scale);
      const height = Math.round(image.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas non disponible'));
        return;
      }

      ctx.drawImage(image, 0, 0, width, height);

      const bandHeight = Math.max(90, height * 0.22);
      const gradient = ctx.createLinearGradient(0, height - bandHeight, 0, height);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, height - bandHeight, width, bandHeight);

      const padding = Math.max(16, width * 0.04);
      let y = height - padding;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';

      for (let i = lines.length - 1; i >= 0; i--) {
        const isFirst = i === 0;
        const fontSize = isFirst ? Math.max(22, width * 0.07) : Math.max(13, width * 0.035);
        ctx.font = `${isFirst ? '700' : '600'} ${fontSize}px system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fillText(lines[i], padding, y);
        y -= fontSize * 1.35;
      }

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Échec de la composition de la photo'));
          }
        },
        'image/jpeg',
        0.88,
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Impossible de charger l'image"));
    };

    image.src = objectUrl;
  });
}
