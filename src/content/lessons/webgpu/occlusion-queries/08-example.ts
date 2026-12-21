const pipelineCaja = device.createRenderPipeline({
  layout: layoutCajas,
  vertex: {
    module: moduloCaja,
    entryPoint: "vs",
    buffers: [{
      arrayStride: 12,
      attributes: [{ shaderLocation: 0, offset: 0, format: "float32x3" }],
    }],
  },
  fragment: {
    module: moduloCaja,
    entryPoint: "fs",
    targets: [{ format: formatoLienzo, writeMask: 0 }],  // ningun canal se escribe
  },
  primitive: {
    topology: "triangle-list",
    cullMode: "none",            // critico: ver la nota de abajo
  },
  depthStencil: {
    format: "depth24plus",
    depthWriteEnabled: false,    // la caja no ensucia la profundidad
    depthCompare: "less-equal",  // pero si se compara contra ella
  },
});
