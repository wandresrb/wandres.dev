// Reserva única, fuera del bucle.
const offsets = new Uint32Array(objetos.length);
for (let i = 0; i < objetos.length; i++) offsets[i] = i * paso;

// En el bucle: sin asignar arrays, sin conversiones.
for (let i = 0; i < objetos.length; i++) {
  pass.setBindGroup(2, grupoObjeto, offsets, i, 1);
  pass.drawIndexed(objetos[i].cuenta);
}
