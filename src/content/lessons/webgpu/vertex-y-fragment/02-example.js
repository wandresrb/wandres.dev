vertex: {
  module: modulo,
  entryPoint: 'vs',
  buffers: [
    {
      // Buffer 0: geometría entrelazada, avanza por vértice.
      arrayStride: 32,
      stepMode: 'vertex',                  // por defecto
      attributes: [
        { shaderLocation: 0, offset: 0,  format: 'float32x3' },  // posición
        { shaderLocation: 1, offset: 12, format: 'float32x3' },  // normal
        { shaderLocation: 2, offset: 24, format: 'float32x2' },  // uv
      ],
    },
    {
      // Buffer 1: datos por instancia, avanza por instancia.
      arrayStride: 16,
      stepMode: 'instance',
      attributes: [
        { shaderLocation: 3, offset: 0,  format: 'float32x3' },  // desplazamiento
        { shaderLocation: 4, offset: 12, format: 'float32'   },  // escala
      ],
    },
  ],
}
