targets: [
  { format: 'rgba16float',
    blend: { color: { srcFactor: 'one', dstFactor: 'one' },
             alpha: { srcFactor: 'one', dstFactor: 'one' } } },
  { format: 'r8unorm',
    blend: { color: { srcFactor: 'zero', dstFactor: 'one-minus-src' },
             alpha: { srcFactor: 'zero', dstFactor: 'one-minus-src' } } },
]
