depthStencil: {
  format: 'depth24plus-stencil8',   // obligatorio
  depthWriteEnabled: true,
  depthCompare: 'less',
  stencilFront: { compare: 'always', failOp: 'keep',
                  depthFailOp: 'keep', passOp: 'keep' },
  stencilBack:  { compare: 'always', failOp: 'keep',
                  depthFailOp: 'keep', passOp: 'keep' },
  stencilReadMask: 0xFFFFFFFF,
  stencilWriteMask: 0xFFFFFFFF,
  depthBias: 0,
  depthBiasSlopeScale: 0,
  depthBiasClamp: 0,
}
