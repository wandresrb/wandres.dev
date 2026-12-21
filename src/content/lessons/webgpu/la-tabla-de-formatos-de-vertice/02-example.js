{
  arrayStride: 24,
  attributes: [
    { shaderLocation: 0, offset: 0,  format: 'float32x3' },  // posicion
    { shaderLocation: 1, offset: 12, format: 'snorm16x2' },  // normal octaedrica
    { shaderLocation: 2, offset: 16, format: 'unorm10-10-10-2' },  // tangente y signo
    { shaderLocation: 3, offset: 20, format: 'unorm16x2' },  // uv
  ],
}
