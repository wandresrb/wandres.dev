// Paso 1: marcar la silueta del objeto con el valor 1.
const marcar = device.createRenderPipeline({
  layout, vertex: { module, entryPoint: 'vs' },
  // Sin fragment: solo queremos la marca, no el color.
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: {
    format: 'depth24plus-stencil8',
    depthWriteEnabled: true,
    depthCompare: 'less',
    stencilFront: { compare: 'always', passOp: 'replace' },
    stencilBack:  { compare: 'always', passOp: 'replace' },
    stencilWriteMask: 0xFF,
  },
});

// Paso 2: dibujar el objeto engordado donde la marca NO esta.
const contorno = device.createRenderPipeline({
  layout, vertex: { module, entryPoint: 'vs_engordado' },
  fragment: { module, entryPoint: 'fs_color_plano', targets: [{ format }] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: {
    format: 'depth24plus-stencil8',
    depthWriteEnabled: false,
    depthCompare: 'always',
    stencilFront: { compare: 'not-equal', passOp: 'keep' },
    stencilBack:  { compare: 'not-equal', passOp: 'keep' },
    stencilReadMask: 0xFF,
    stencilWriteMask: 0x00, // esta pasada lee pero no escribe
  },
});

// En el pass:
pass.setStencilReference(1);
pass.setPipeline(marcar);   pass.draw(n);
pass.setPipeline(contorno); pass.draw(n);
