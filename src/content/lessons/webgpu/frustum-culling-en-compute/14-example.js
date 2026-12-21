const GRUPO = 64;
const pase = encoder.beginComputePass({ label: 'frustum culling' });
pase.setPipeline(pipelineCull);
pase.setBindGroup(0, grupoCull);
pase.dispatchWorkgroups(Math.ceil(numInstancias / GRUPO));
pase.end();
