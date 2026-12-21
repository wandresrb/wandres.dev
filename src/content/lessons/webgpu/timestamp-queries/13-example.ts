await bufferLectura.mapAsync(GPUMapMode.READ);
const crudos = new BigInt64Array(bufferLectura.getMappedRange());
const inicio = crudos[0];
const fin = crudos[1];
bufferLectura.unmap();                    // crudos deja de ser válido aquí

const ms = Number(fin - inicio) / 1e6;
