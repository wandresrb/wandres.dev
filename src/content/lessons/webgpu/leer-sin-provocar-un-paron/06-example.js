const lector = new LectorGPU(device, 4, 4, 'contador de visibles');

function frame(t) {
  const encoder = device.createCommandEncoder({ label: 'frame' });

  // Reiniciar el contador que el compute shader va a incrementar.
  encoder.clearBuffer(contador, 0, 4);

  const sim = encoder.beginComputePass({ label: 'culling' });
  sim.setPipeline(pipelineCulling);
  sim.setBindGroup(0, grupoCulling);
  sim.dispatchWorkgroups(Math.ceil(numObjetos / 64));
  sim.end();

  // Encolar la lectura del contador. Si no hay sitio, se salta y no pasa nada.
  lector.grabarCopia(encoder, contador);

  const render = encoder.beginRenderPass(descRender);
  dibujar(render);
  render.end();

  device.queue.submit([encoder.finish()]);
  lector.trasEnviar();                       // SIEMPRE despues del submit

  // Consumir el ultimo valor disponible, que sera de hace 2 o 3 fotogramas.
  if (lector.ultimo) {
    const visibles = new Uint32Array(lector.ultimo)[0];
    hud.textContent = `${visibles} objetos visibles`;
  }

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
