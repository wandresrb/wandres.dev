// Fase 'auto': los layouts salen del pipeline, pero viven en variables con nombre.
const pipeline = device.createRenderPipeline({ layout: 'auto', /* ... */ });
const layoutFrame    = pipeline.getBindGroupLayout(0);
const layoutMaterial = pipeline.getBindGroupLayout(1);

// El resto del renderer solo conoce estas dos variables.
const grupoFrame = device.createBindGroup({ layout: layoutFrame, entries: [...] });
