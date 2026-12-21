// Blob para descargar o subir
const blob = await lienzo.convertToBlob({ type: 'image/webp', quality: 0.9 });

// ImageBitmap para dibujar en otro sitio: sin copia, pero vacia el origen
const bitmap = lienzo.transferToImageBitmap();
ctx.drawImage(bitmap, 0, 0);   // en el canvas de destino
bitmap.close();
