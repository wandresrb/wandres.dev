const gbufferPipeline = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex:   { module, entryPoint: 'vs', buffers: [layoutVertices] },
  fragment: {
    module,
    entryPoint: 'fs_gbuffer',
    targets: [
      { format: 'rgba8unorm-srgb' },   // 4 bytes
      { format: 'rg16float'       },   // 4 bytes
      { format: 'rgba8unorm'      },   // 4 bytes
      { format: 'rgba16float'     },   // 8 bytes
    ],
  },
  depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'less' },
});
