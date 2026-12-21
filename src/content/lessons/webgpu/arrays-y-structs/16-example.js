// Mismo buffer, dos vistas de longitudes distintas.
const grupoCompleto = device.createBindGroup({
  layout, entries: [{ binding: 0, resource: { buffer: particulas } }],
});
const grupoMitad = device.createBindGroup({
  layout, entries: [{ binding: 0, resource: { buffer: particulas, offset: 0, size: 48 * 500 } }],
});
