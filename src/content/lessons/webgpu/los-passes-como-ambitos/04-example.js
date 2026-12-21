const computo = encoder.beginComputePass({ label: 'simulacion' });
computo.setPipeline(pipelineSimulacion);
computo.setBindGroup(0, recursos);
computo.dispatchWorkgroups(Math.ceil(N / 64));
computo.end();
