targets: [
  { format: 'rgba16float',
    blend: {
      color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
      alpha: { srcFactor: 'one',       dstFactor: 'one-minus-src-alpha', operation: 'add' },
    } },
  { format: 'rgba8unorm', writeMask: GPUColorWrite.ALL },
  { format: 'rg16float',  writeMask: GPUColorWrite.RED | GPUColorWrite.GREEN },
],
