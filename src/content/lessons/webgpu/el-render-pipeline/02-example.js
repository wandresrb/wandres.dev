const pipeline = device.createRenderPipeline({
  label: 'triangulo',
  layout: 'auto',
  vertex: {
    module: modulo,
    entryPoint: 'vs',
    buffers: [],
  },
  primitive: {
    topology: 'triangle-list',
    frontFace: 'ccw',
    cullMode: 'none',
  },
  depthStencil: undefined,
  multisample: {
    count: 1,
    mask: 0xFFFFFFFF,
    alphaToCoverageEnabled: false,
  },
  fragment: {
    module: modulo,
    entryPoint: 'fs',
    targets: [{ format: FORMATO_CANVAS }],
  },
});
