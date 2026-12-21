{
  format: 'bgra8unorm',
  blend: {
    color: { operation: 'add', srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' },
    alpha: { operation: 'add', srcFactor: 'one',       dstFactor: 'one-minus-src-alpha' },
  },
}
