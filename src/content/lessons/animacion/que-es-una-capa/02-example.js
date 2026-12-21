// Memoria aproximada de una capa, en bytes.
// 4 bytes por pixel: RGBA de 8 bits por canal.
function memoriaCapa(anchoCss, altoCss, dpr = devicePixelRatio) {
  return Math.round(anchoCss * dpr) * Math.round(altoCss * dpr) * 4;
}

const mb = (b) => (b / 1024 / 1024).toFixed(1) + ' MB';

console.log(mb(memoriaCapa(320, 200)));   // tarjeta pequena, dpr 2
console.log(mb(memoriaCapa(1440, 900)));  // panel a pantalla completa
