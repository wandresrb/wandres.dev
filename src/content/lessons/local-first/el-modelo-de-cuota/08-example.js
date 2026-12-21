// localStorage guarda UTF-16: cada unidad de codigo ocupa 2 bytes
const bytesAprox = (clave, valor) => (clave.length + valor.length) * 2;

const serializado = JSON.stringify(estado);
if (bytesAprox("estado", serializado) > 4_000_000) {
  // margen de seguridad bajo el techo: este dato no es para localStorage
  await guardarEnIndexedDB("estado", estado);
}
