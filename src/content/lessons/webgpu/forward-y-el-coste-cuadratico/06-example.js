const module = device.createShaderModule({ code: wgsl, label: 'pbr' });

const pipelineOchoLuces = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex:   { module, entryPoint: 'vs' },
  fragment: {
    module,
    entryPoint: 'fs_pbr',
    constants: { MAX_LUCES: 8, USA_SOMBRAS: 0 },   // los bool se pasan como 0 o 1
    targets: [{ format: formatoLienzo }],
  },
  depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
});
