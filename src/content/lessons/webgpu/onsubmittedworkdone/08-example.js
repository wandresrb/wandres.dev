// CORRECTO: no hace falta ninguna espera.
const encoder = device.createCommandEncoder();
const a = encoder.beginComputePass();  /* escribe en resultado */  a.end();
const b = encoder.beginRenderPass(d);  /* lee resultado */         b.end();
device.queue.submit([encoder.finish()]);
