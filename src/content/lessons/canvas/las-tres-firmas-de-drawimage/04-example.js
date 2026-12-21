// Recortar la mitad derecha de una imagen de 800x600 y dibujarla a 200x150
ctx.drawImage(img,
  400, 0, 400, 600,     // origen: mitad derecha, en pixeles de la imagen
  20, 20, 200, 150);    // destino: en unidades del contexto
