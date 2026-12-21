// Pase 1: cada workgroup reduce 256 elementos a 1.
// Pase 2: reduce los parciales a un unico valor.
// Se leen 4 bytes en lugar de 4 MB.
encoder.copyBufferToBuffer(parcialFinal, 0, staging, 0, 4);
