const module = device.createShaderModule({ code: wgsl });

function pipelineCon(tam) {
  return device.createComputePipeline({
    layout: 'auto',
    compute: { module, entryPoint: 'main', constants: { TAM: tam } },
  });
}

const p64  = pipelineCon(64);
const p256 = pipelineCon(256);
