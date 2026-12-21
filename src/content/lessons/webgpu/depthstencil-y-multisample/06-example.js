// Pipeline 1: escribe 1 en el stencil donde dibuje, sin tocar el color.
const marcar = {
  format: 'depth24plus-stencil8',
  depthWriteEnabled: false, depthCompare: 'always',
  stencilFront: { compare: 'always', passOp: 'replace',
                  failOp: 'keep', depthFailOp: 'keep' },
  stencilBack:  { compare: 'always', passOp: 'replace',
                  failOp: 'keep', depthFailOp: 'keep' },
  stencilWriteMask: 0xFF,
};

// Pipeline 2: dibuja solo donde el stencil vale 1.
const dentro = {
  format: 'depth24plus-stencil8',
  depthWriteEnabled: true, depthCompare: 'less',
  stencilFront: { compare: 'equal', passOp: 'keep',
                  failOp: 'keep', depthFailOp: 'keep' },
  stencilBack:  { compare: 'equal', passOp: 'keep',
                  failOp: 'keep', depthFailOp: 'keep' },
  stencilReadMask: 0xFF, stencilWriteMask: 0x00,
};
