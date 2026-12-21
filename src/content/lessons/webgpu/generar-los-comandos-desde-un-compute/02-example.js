function fotograma() {
  const encoder = device.createCommandEncoder({ label: 'fotograma' });

  // 1. Poner a cero los contadores y los instanceCount del fotograma anterior.
  //    clearBuffer es un comando del encoder: no sincroniza con la CPU.
  encoder.clearBuffer(contadores);

  // 2. Decidir que se dibuja. Una invocacion por objeto de la escena.
  const cull = encoder.beginComputePass({ label: 'seleccion' });
  cull.setPipeline(pipeSeleccion);
  cull.setBindGroup(0, grupoSeleccion);
  cull.dispatchWorkgroups(Math.ceil(numObjetos / 64));
  cull.end();

  // 3. Convertir los contadores en argumentos de dibujo.
  const prep = encoder.beginComputePass({ label: 'argumentos' });
  prep.setPipeline(pipeArgumentos);
  prep.setBindGroup(0, grupoArgumentos);
  prep.dispatchWorkgroups(Math.ceil(numLotes / 64));
  prep.end();

  // 4. Dibujar. Ni un solo numero de escena en esta parte.
  const render = encoder.beginRenderPass(descriptorRender);
  render.setPipeline(pipeline);
  render.setBindGroup(0, grupoEscena);
  render.setVertexBuffer(0, megaVertices);
  render.setIndexBuffer(megaIndices, 'uint32');
  for (let i = 0; i < numLotes; i++) {
    render.drawIndexedIndirect(argumentos, i * 20);
  }
  render.end();

  device.queue.submit([encoder.finish()]);
}
