const nav = performance.getEntriesByType('navigation')[0];
const transferencia = nav.responseEnd - nav.responseStart;
const bytes = nav.encodedBodySize;   // bytes comprimidos recibidos

console.log({
  bytesComprimidos: bytes,
  bytesSinComprimir: nav.decodedBodySize,
  msDeTransferencia: Math.round(transferencia),
  MbpsEfectivos: ((bytes * 8) / (transferencia / 1000) / 1e6).toFixed(2),
});
