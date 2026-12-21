// Fase de construccion: una vez.
const pipeline = await device.createRenderPipelineAsync(descPipeline);
const uniformes = device.createBuffer({
  size: 64,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});
const grupo = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [{ binding: 0, resource: { buffer: uniformes } }],
});

// Fase de fotograma: solo escribir datos y grabar comandos.
function frame(t) {
  device.queue.writeBuffer(uniformes, 0, matrices);

  const encoder = device.createCommandEncoder({ label: 'frame' });
  const pase = encoder.beginRenderPass({
    colorAttachments: [{
      view: contexto.getCurrentTexture().createView(),
      clearValue: { r: 0.05, g: 0.05, b: 0.08, a: 1 },
      loadOp: 'clear',
      storeOp: 'store',
    }],
  });
  pase.setPipeline(pipeline);
  pase.setBindGroup(0, grupo);
  pase.draw(3);
  pase.end();
  device.queue.submit([encoder.finish()]);

  requestAnimationFrame(frame);
}
