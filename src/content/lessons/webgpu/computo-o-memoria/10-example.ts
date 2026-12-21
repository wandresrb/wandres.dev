function crearVariante(calculo: boolean, mip: number): GPURenderPipeline {
  return device.createRenderPipeline({
    layout: layoutSombreado,
    vertex: { module: modulo, entryPoint: "vs" },
    fragment: {
      module: modulo,                       // el mismo modulo, sin recompilar el WGSL
      entryPoint: "fs",
      constants: { CALCULO: calculo ? 1 : 0, MIP_FORZADO: mip },
      targets: [{ format: formatoLienzo }],
    },
    depthStencil: { format: "depth24plus", depthWriteEnabled: true, depthCompare: "less" },
  });
}

const variantes = {
  normal:     crearVariante(true,  0),
  sinCalculo: crearVariante(false, 0),   // experimento 2
  menosDatos: crearVariante(true,  2),   // experimento 3: fuerza mip 2, un 16avo de texeles
};
