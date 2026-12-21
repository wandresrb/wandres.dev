const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex:   { module, buffers: [layoutVertices] },
  fragment: { module, targets: [{ format }] },
});

const grupo = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [
    { binding: 0, resource: { buffer: uniformes } },
    { binding: 1, resource: sampler },
    { binding: 2, resource: textura.createView() },
  ],
});
