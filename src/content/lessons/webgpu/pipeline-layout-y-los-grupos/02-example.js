const pipelineLayout = device.createPipelineLayout({
  label: 'opaco',
  bindGroupLayouts: [
    layoutFrame,     // -> @group(0)
    layoutMaterial,  // -> @group(1)
    layoutObjeto,    // -> @group(2)
  ],
});

const pipeline = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex: { module, buffers: [...] },
  fragment: { module, targets: [{ format }] },
});
