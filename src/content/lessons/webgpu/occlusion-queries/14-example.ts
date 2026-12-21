encoder.resolveQuerySet(querySet, 0, candidatos.length, bufferResolucion, 0);
encoder.copyBufferToBuffer(bufferResolucion, 0, bufferLectura, 0, candidatos.length * 8);
// ...mas tarde, sin await en el bucle de fotograma:
const muestras = new BigUint64Array(bufferLectura.getMappedRange());
visible[i] = muestras[i] > 0n;
