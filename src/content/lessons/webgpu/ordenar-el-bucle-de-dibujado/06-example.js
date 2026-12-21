// clave de 32 bits en la parte alta, índice de 20 bits en la baja: 52 bits, exacto.
const paquete = new Float64Array(draws.length);
for (let i = 0; i < draws.length; i++) {
  paquete[i] = claves[i] * 0x100000 + i;
}
paquete.sort();   // ordenación numérica nativa sobre un TypedArray

for (let k = 0; k < paquete.length; k++) {
  const i = paquete[k] % 0x100000;
  emitir(draws[i]);
}
