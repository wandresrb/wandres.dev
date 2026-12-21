await staging.mapAsync(GPUMapMode.READ);
const copia = new Float32Array(staging.getMappedRange().slice(0));   // copia real
staging.unmap();
// 'copia' sobrevive y es tuya.
