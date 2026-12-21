/**
 * Bytes que ocupa una textura en memoria de video.
 * @param {number} ancho
 * @param {number} alto
 * @param {number} bytesPorTexel 4 para RGBA de 8 bits, 8 para RGBA de 16 bits
 * @param {boolean} conMipmaps
 */
export function bytesEnGPU(ancho, alto, bytesPorTexel = 4, conMipmaps = true) {
  const base = ancho * alto * bytesPorTexel;
  return conMipmaps ? Math.ceil(base * 4 / 3) : base;
}

console.log(bytesEnGPU(4096, 4096));           // ~89,5 MB
console.log(bytesEnGPU(2048, 2048));           // ~22,4 MB
console.log(bytesEnGPU(1024, 1024));           // ~5,6 MB
console.log(bytesEnGPU(2048, 2048, 8));        // ~44,7 MB en HDR de 16 bits
