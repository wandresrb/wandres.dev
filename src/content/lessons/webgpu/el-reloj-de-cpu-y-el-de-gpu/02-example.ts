const t0 = performance.now();
device.queue.submit([encoder.finish()]);
const t1 = performance.now();
console.log(`fotograma: ${(t1 - t0).toFixed(2)} ms`);   // 0,08 ms
