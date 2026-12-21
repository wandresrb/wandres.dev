const pipeline = device.createRenderPipeline({
  label: 'triangulo',
  layout: 'auto',
  vertex: { module: modulo, entryPoint: 'vs' },
  fragment: { module: modulo, entryPoint: 'fs', targets: [{ format: FORMATO_CANVAS }] },
});
