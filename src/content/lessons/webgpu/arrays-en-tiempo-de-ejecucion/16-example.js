// El mismo buffer, dos vistas de longitudes distintas.
const grupoTodas = device.createBindGroup({
  layout, entries: [{ binding: 0, resource: { buffer: bufParticulas } }],
});
const grupoMitad = device.createBindGroup({
  layout, entries: [{ binding: 0,
    resource: { buffer: bufParticulas, offset: 0, size: bufParticulas.size / 2 } }],
});
