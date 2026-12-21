vertex: {
  module,
  entryPoint: 'vs',
  buffers: [
    { // Geometria: avanza por vertice.
      arrayStride: 32,
      stepMode: 'vertex',
      attributes: [
        { shaderLocation: 0, offset: 0,  format: 'float32x3' }, // posicion
        { shaderLocation: 1, offset: 12, format: 'float32x3' }, // normal
        { shaderLocation: 2, offset: 24, format: 'float32x2' }, // uv
      ],
    },
    { // Instancias: avanza por instancia. Una matriz ocupa cuatro locations.
      arrayStride: 80,
      stepMode: 'instance',
      attributes: [
        { shaderLocation: 3, offset: 0,  format: 'float32x4' },
        { shaderLocation: 4, offset: 16, format: 'float32x4' },
        { shaderLocation: 5, offset: 32, format: 'float32x4' },
        { shaderLocation: 6, offset: 48, format: 'float32x4' },
        { shaderLocation: 7, offset: 64, format: 'float32x4' }, // color
      ],
    },
  ],
}
