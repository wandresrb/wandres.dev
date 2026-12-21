const modulo = device.createShaderModule({ label: 'escena', code: fuente });

const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex:   { module: modulo, entryPoint: 'vs' },
  fragment: { module: modulo, entryPoint: 'fsOpaco', targets: [{ format }] },
  primitive: { topology: 'triangle-list' },
});
