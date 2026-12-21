// Generar un degradado procedural sin tocar el canvas hasta el final
function degradadoProcedural(ancho, alto) {
  const bytes = new Uint8ClampedArray(ancho * alto * 4);
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const i = (y * ancho + x) * 4;
      bytes[i]     = (x / ancho) * 255;
      bytes[i + 1] = (y / alto) * 255;
      bytes[i + 2] = 180;
      bytes[i + 3] = 255;
    }
  }
  return new ImageData(bytes, ancho, alto);
}

ctx.putImageData(degradadoProcedural(300, 200), 0, 0);
