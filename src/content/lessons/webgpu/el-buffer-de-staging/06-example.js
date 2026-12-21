const encoder = device.createCommandEncoder({ label: 'computo y lectura' });

const pase = encoder.beginComputePass();
pase.setPipeline(pipeline);
pase.setBindGroup(0, grupo);
pase.dispatchWorkgroups(Math.ceil(N / 64));
pase.end();

encoder.copyBufferToBuffer(trabajo, 0, staging, 0, TAM);
device.queue.submit([encoder.finish()]);
