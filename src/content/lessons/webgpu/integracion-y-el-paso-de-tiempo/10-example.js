const H = 1 / 120;              // paso fijo de simulacion
const MAX_PASOS = 8;            // techo por frame
let acumulado = 0;
let anterior = performance.now();

function frame(ahora) {
  let dt = (ahora - anterior) / 1000;
  anterior = ahora;

  // Techo al delta: si la pestana estuvo en segundo plano, dt puede
  // valer treinta segundos y no queremos simularlos.
  dt = Math.min(dt, 0.25);
  acumulado += dt;

  let pasos = 0;
  const enc = device.createCommandEncoder();
  const pass = enc.beginComputePass();
  pass.setPipeline(pipeIntegrar);
  pass.setBindGroup(0, bgSim);
  while (acumulado >= H && pasos < MAX_PASOS) {
    pass.dispatchWorkgroups(Math.ceil(N / 64));
    acumulado -= H;
    pasos++;
  }
  pass.end();
  // ... render ...
  device.queue.submit([enc.finish()]);
  requestAnimationFrame(frame);
}
