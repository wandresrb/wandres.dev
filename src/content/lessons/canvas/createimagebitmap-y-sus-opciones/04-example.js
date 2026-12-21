const respuesta = await fetch('/foto.jpg');
const blob = await respuesta.blob();
const bitmap = await createImageBitmap(blob);
ctx.drawImage(bitmap, 0, 0);
