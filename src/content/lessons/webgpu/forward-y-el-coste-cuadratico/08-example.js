const prepass = device.createRenderPipeline({
  label: 'depth prepass',
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs_solo_posicion', buffers: [layoutVertices] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: {
    format: 'depth32float',
    depthWriteEnabled: true,
    depthCompare: 'less',
  },
  // sin fragment: no hay ningun color attachment y no se ejecuta ningun fragment shader
});

const sombreado = device.createRenderPipeline({
  label: 'forward shading',
  layout: pipelineLayout,
  vertex:   { module, entryPoint: 'vs_completo', buffers: [layoutVertices] },
  fragment: { module, entryPoint: 'fs_pbr', targets: [{ format: formatoLienzo }] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: {
    format: 'depth32float',
    depthWriteEnabled: false,
    depthCompare: 'equal',
  },
});
