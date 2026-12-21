const encoder = device.createCommandEncoder();

const a = encoder.beginRenderPass(descA);
// encoder.copyBufferToBuffer(...);   <- error: el encoder esta bloqueado
// const b = encoder.beginRenderPass(descB);  <- error: ya hay un pase abierto
a.end();

encoder.copyBufferToBuffer(x, y, tam);   // ahora si

const b = encoder.beginComputePass();
b.end();

device.queue.submit([encoder.finish()]);
