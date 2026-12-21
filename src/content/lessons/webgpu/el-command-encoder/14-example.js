const encoder = device.createCommandEncoder({ label: 'frame' });

encoder.clearBuffer(contadores);                    // preparacion

const computo = encoder.beginComputePass();
// ... simulacion
computo.end();

encoder.copyBufferToBuffer(resultado, staging, tam); // entre pases

const render = encoder.beginRenderPass(desc);
// ... dibujado
render.end();

device.queue.submit([encoder.finish()]);
