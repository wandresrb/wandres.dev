const enc = device.createCommandEncoder();
const pass = enc.beginComputePass();

// Fase A: cada workgroup escribe su parcial.
pass.setPipeline(pipeReducirBloques);
pass.setBindGroup(0, bgFaseA);
pass.dispatchWorkgroups(numBloques);

// Fase B: ve TODOS los parciales de la fase A. Barrera implicita.
pass.setPipeline(pipeReducirParciales);
pass.setBindGroup(0, bgFaseB);
pass.dispatchWorkgroups(1);

pass.end();
device.queue.submit([enc.finish()]);
