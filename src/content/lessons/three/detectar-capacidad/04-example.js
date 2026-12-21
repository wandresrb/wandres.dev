const cap = renderer.capabilities;
console.log({
  maxTextura: cap.maxTextureSize,        // 4096 en hardware antiguo, 16384 hoy
  maxAtributos: cap.maxAttributes,
  maxMuestras: cap.maxSamples,           // muestras de MSAA disponibles
  anisotropia: cap.getMaxAnisotropy(),   // 1 en hardware muy limitado
  precision: cap.precision,              // 'highp' o 'mediump'
});
