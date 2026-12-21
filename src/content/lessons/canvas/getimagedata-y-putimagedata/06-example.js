// Componer un ImageData respetando alfa, composicion y transformaciones
const bitmap = await createImageBitmap(datos);
ctx.globalAlpha = 0.5;
ctx.drawImage(bitmap, x, y);
bitmap.close();
