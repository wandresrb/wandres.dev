const cfg = { CALIDAD: 2, USA_NIEBLA: 1, NUM_LUCES: 8 };

const pipeline = device.createRenderPipeline({
  layout: disposicion,
  vertex:   { module: m, entryPoint: 'vs', buffers, constants: cfg },
  fragment: { module: m, entryPoint: 'fs', targets, constants: cfg },
  primitive: { topology: 'triangle-list' },
});
