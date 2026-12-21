const transparentes = device.createRenderPipeline({
  layout: layoutForward,
  vertex:   { module: modForward, entryPoint: 'vs' },
  fragment: {
    module: modForward,
    entryPoint: 'fs_pbr_forward',
    targets: [{
      format: formatoHDR,
      blend: {
        color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
        alpha: { srcFactor: 'one',       dstFactor: 'one-minus-src-alpha', operation: 'add' },
      },
    }],
  },
  depthStencil: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'less' },
});
