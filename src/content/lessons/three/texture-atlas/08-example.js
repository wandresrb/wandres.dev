// Coste aproximado de una textura en VRAM, con mipmaps
function bytesTextura(ancho, alto, bytesPorTexel = 4, conMipmaps = true) {
  const base = ancho * alto * bytesPorTexel;
  return conMipmaps ? Math.round(base * 4 / 3) : base;
}

console.log(bytesTextura(2048, 2048));   // ~22.4 MB
console.log(bytesTextura(1024, 1024));   // ~5.6 MB
