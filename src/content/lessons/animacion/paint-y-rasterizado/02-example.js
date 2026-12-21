// Pixeles de dispositivo que hay que rasterizar por fotograma
// para una region CSS dada.
function pixelesPorFrame(anchoCss, altoCss) {
  const dpr = window.devicePixelRatio;
  return Math.round(anchoCss * dpr) * Math.round(altoCss * dpr);
}

// Una tarjeta de 320x200 en una pantalla dpr 2
console.log(pixelesPorFrame(320, 200));     // 256 000
// Un panel de 1200x800 en la misma pantalla
console.log(pixelesPorFrame(1200, 800));    // 7 680 000
