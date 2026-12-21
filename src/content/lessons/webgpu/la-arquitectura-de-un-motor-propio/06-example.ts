const uniformesObjeto = device.createBuffer({
  label: 'uniformes-por-objeto',
  size: alineado(numObjetos * 256, 256),
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});

// Un solo bind group para todos los objetos.
const grupoObjeto = device.createBindGroup({
  label: 'grupo-objeto',
  layout: layoutObjeto,
  entries: [{
    binding: 0,
    resource: { buffer: uniformesObjeto, offset: 0, size: 256 },
  }],
});

// En el bucle de dibujado no se crea nada: solo se mueve el offset.
for (let i = 0; i < numObjetos; i++) {
  pass.setBindGroup(3, grupoObjeto, [i * 256]);
  pass.drawIndexed(indices[i].cuenta, 1, indices[i].primero, 0);
}
