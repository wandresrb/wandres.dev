const pipeline = device.createRenderPipeline({
  label: 'pbr con 8 luces y niebla',
  layout: disposicion,
  vertex: {
    module: modulo,
    entryPoint: 'vs',
    buffers: [layoutVertices],
    constants: { ESCALA_MUNDO: 100.0 },
  },
  fragment: {
    module: modulo,
    entryPoint: 'fs',
    targets: [{ format }],
    constants: {
      NUM_LUCES: 8,
      USA_NIEBLA: 1,
      EXPOSICION: 1.2,
    },
  },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
});
