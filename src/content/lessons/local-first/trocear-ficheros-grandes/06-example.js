// Troceado por contenido: la frontera la decide la ventana, no el indice
function trocearPorContenido(bytes, { min = 65536, medio = 262144, max = 1048576 }) {
  const mascara = medio - 1;          // longitud media esperada de 2 elevado a k
  const trozos = [];
  let huella = 0, inicio = 0;
  for (let i = 0; i < bytes.length; i++) {
    huella = rodar(huella, bytes[i], bytes[i - 48]);   // ventana de 48 bytes
    const largo = i - inicio + 1;
    if (largo < min) continue;                          // suelo para no fragmentar
    if ((huella & mascara) === 0 || largo >= max) {     // frontera o techo
      trozos.push(bytes.slice(inicio, i + 1));
      inicio = i + 1;
      huella = 0;
    }
  }
  if (inicio < bytes.length) trozos.push(bytes.slice(inicio));
  return trozos;
}
