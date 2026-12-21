{ binding: 0, visibility: GPUShaderStage.FRAGMENT,
  texture: { sampleType: 'float', viewDimension: '2d-array' } }

// La vista por defecto ya es '2d-array' para esta textura.
const vista = arrayTexturas.createView();
