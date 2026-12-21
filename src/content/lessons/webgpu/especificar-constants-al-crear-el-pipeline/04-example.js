const pipelineComputo = device.createComputePipeline({
  layout: disposicion,
  compute: {
    module: modulo,
    entryPoint: 'reducir',
    constants: { TAM_GRUPO: 256 },
  },
});
