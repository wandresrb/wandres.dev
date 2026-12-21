// Frontera decidida por el contenido: una ventana deslizante sobre los bytes
function trocear(bytes, mascara = 0x1fff) {
  const bloques = []; let inicio = 0, huella = 0;
  for (let i = 0; i < bytes.length; i++) {
    huella = ((huella << 1) + bytes[i]) >>> 0;      // huella deslizante
    if ((huella & mascara) === 0 || i - inicio > 65536) {
      bloques.push(bytes.subarray(inicio, i + 1));  // aqui corta el dato
      inicio = i + 1;
    }
  }
  if (inicio < bytes.length) bloques.push(bytes.subarray(inicio));
  return bloques;   // insertar un byte al inicio solo altera el primer bloque
}
