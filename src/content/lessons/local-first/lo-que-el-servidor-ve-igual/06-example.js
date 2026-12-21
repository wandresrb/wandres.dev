// Relleno a cubos: el tamano deja de ser una lectura directa del contenido
const CUBOS = [256, 1024, 4096, 16384, 65536];

function rellenar(bytes) {
  const destino = CUBOS.find(c => c >= bytes.length) ?? potenciaSiguiente(bytes.length);
  return concatenar(bytes, ceros(destino - bytes.length));   // el receptor recorta
}
