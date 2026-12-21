buffers: [
  {
    arrayStride: 20,
    stepMode: 'vertex',                     // geometria compartida
    attributes: [
      { shaderLocation: 0, offset: 0,  format: 'float32x3' },
      { shaderLocation: 1, offset: 12, format: 'float32x2' },
    ],
  },
  {
    arrayStride: 16,
    stepMode: 'instance',                   // datos por instancia
    attributes: [
      { shaderLocation: 2, offset: 0,  format: 'float32x3' },   // desplazamiento
      { shaderLocation: 3, offset: 12, format: 'float32'   },   // escala
    ],
  },
]
