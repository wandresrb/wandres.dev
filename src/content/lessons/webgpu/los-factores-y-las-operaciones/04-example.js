const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex: { module, entryPoint: 'vs' },
  fragment: {
    module,
    entryPoint: 'fs',
    targets: [{
      format: navigator.gpu.getPreferredCanvasFormat(),
      blend: {
        color: { operation: 'add', srcFactor: 'src-alpha',
                 dstFactor: 'one-minus-src-alpha' },
        alpha: { operation: 'add', srcFactor: 'one',
                 dstFactor: 'one-minus-src-alpha' },
      },
      writeMask: GPUColorWrite.ALL,
    }],
  },
  primitive: { topology: 'triangle-list' },
});
