// Fase explícita: los layouts son la fuente, el pipeline el consumidor.
const layoutFrame    = device.createBindGroupLayout({ label: 'frame',    entries: [...] });
const layoutMaterial = device.createBindGroupLayout({ label: 'material', entries: [...] });

const pipelineLayout = device.createPipelineLayout({
  bindGroupLayouts: [layoutFrame, layoutMaterial],
});
const pipeline = device.createRenderPipeline({ layout: pipelineLayout, /* ... */ });

const grupoFrame = device.createBindGroup({ layout: layoutFrame, entries: [...] });
