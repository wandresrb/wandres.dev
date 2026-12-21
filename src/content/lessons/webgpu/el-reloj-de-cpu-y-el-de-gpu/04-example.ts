device.queue.submit([encoder.finish()]);
const t0 = performance.now();
await device.queue.onSubmittedWorkDone();
const t1 = performance.now();   // esto si es tiempo de GPU... de otra aplicacion
