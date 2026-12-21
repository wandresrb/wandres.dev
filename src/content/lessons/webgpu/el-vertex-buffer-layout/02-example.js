const pipeline = device.createRenderPipeline({
  layout: disposicion,
  vertex: {
    module,
    entryPoint: 'vs',
    buffers: [
      {
        arrayStride: 32,          // bytes de un vertice al siguiente
        stepMode: 'vertex',       // por defecto
        attributes: [
          { shaderLocation: 0, offset: 0,  format: 'float32x3' },  // posicion
          { shaderLocation: 1, offset: 12, format: 'float32x3' },  // normal
          { shaderLocation: 2, offset: 24, format: 'float32x2' },  // uv
        ],
      },
    ],
  },
  fragment: { module, entryPoint: 'fs', targets: [{ format }] },
});
