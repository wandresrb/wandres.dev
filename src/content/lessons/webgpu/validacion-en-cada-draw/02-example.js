// Todo esto es coste de creacion, una vez en la vida del programa.
const pipeline = device.createRenderPipeline({
  label: 'malla opaca',
  layout: device.createPipelineLayout({ bindGroupLayouts: [layoutEscena, layoutMaterial] }),
  vertex: { module, entryPoint: 'vs', buffers: [disposicionDeVertices] },
  fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
});

// Y esto es lo unico que se paga por objeto y por fotograma.
pase.setPipeline(pipeline);
pase.setBindGroup(1, materialA);
pase.draw(cuenta);
