// Troceado de tamano fijo: correcto, simple y catastrofico ante inserciones
function trocearFijo(bytes, tam = 262144) {
  const trozos = [];
  for (let i = 0; i < bytes.length; i += tam) trozos.push(bytes.slice(i, i + tam));
  return trozos;   // insertar un byte al principio cambia todos los trozos
}
