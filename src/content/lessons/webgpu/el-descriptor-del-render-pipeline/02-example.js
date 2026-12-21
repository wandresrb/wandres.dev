const pipeline = device.createRenderPipeline({
  label: 'opaco-pbr',
  layout: pipelineLayout,        // obligatorio: GPUPipelineLayout o 'auto'
  vertex: {                      // obligatorio
    module: modulo,
    entryPoint: 'vs',            // opcional si hay un solo @vertex
    constants: {},               // override constants
    buffers: [layoutVertices],   // opcional
  },
  fragment: {                    // opcional
    module: modulo,
    entryPoint: 'fs',
    targets: [{ format: 'bgra8unorm' }],
  },
  primitive: {                   // opcional, todo tiene defecto
    topology: 'triangle-list',
    frontFace: 'ccw',
    cullMode: 'back',
  },
  depthStencil: {                // opcional
    format: 'depth24plus',
    depthWriteEnabled: true,
    depthCompare: 'less',
  },
  multisample: {                 // opcional, todo tiene defecto
    count: 1,
    mask: 0xFFFFFFFF,
    alphaToCoverageEnabled: false,
  },
});
