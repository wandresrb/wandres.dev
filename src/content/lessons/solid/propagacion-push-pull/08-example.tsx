batch(() => {
  setN(4);   // se acumula, no propaga todavia
  setN(6);   // se acumula
  setN(7);   // valor final del lote: 7
});
// una sola propagacion con n = 7: par recomputa una vez (impar -> cambio),
// etiqueta una vez ("impar"), effect una vez. No tres ondas: una.
