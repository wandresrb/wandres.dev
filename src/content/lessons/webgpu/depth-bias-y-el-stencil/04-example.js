// Pipeline de un mapa de sombras. Los valores son un punto de partida
// razonable; el ajuste fino depende de la resolucion del mapa y de la escena.
const pipelineSombras = device.createRenderPipeline({
  label: 'shadow map',
  layout: layoutSombras,
  vertex: { module, entryPoint: 'vs_solo_posicion' },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: {
    format: 'depth32float',
    depthWriteEnabled: true,
    depthCompare: 'less',
    depthBias: 2,
    depthBiasSlopeScale: 2.0,
    depthBiasClamp: 0.01,
  },
});
