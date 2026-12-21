const modulo = device.createShaderModule({ code: wgsl });

for (const tam of [32, 64, 128, 256]) {
  const pipeline = await device.createComputePipelineAsync({
    layout: 'auto',
    compute: { module: modulo, entryPoint: 'principal', constants: { TAM: tam } },
  });
  const grupos = Math.ceil(n / tam);
  console.log(tam, await medirConTimestamps(pipeline, grupos));
}
