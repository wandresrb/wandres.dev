async function precalentar(device, pipelines, formatos) {
  const dummy = device.createTexture({
    size: [1, 1], format: formatos.color,
    usage: GPUTextureUsage.RENDER_ATTACHMENT,
  });
  const dummyDepth = device.createTexture({
    size: [1, 1], format: formatos.profundidad,
    usage: GPUTextureUsage.RENDER_ATTACHMENT,
  });

  const encoder = device.createCommandEncoder({ label: 'precalentado' });
  const pass = encoder.beginRenderPass({
    colorAttachments: [{ view: dummy.createView(),
      loadOp: 'clear', storeOp: 'discard', clearValue: [0, 0, 0, 0] }],
    depthStencilAttachment: { view: dummyDepth.createView(),
      depthLoadOp: 'clear', depthStoreOp: 'discard', depthClearValue: 1 },
  });

  for (const { pipeline, grupos } of pipelines) {
    pass.setPipeline(pipeline);
    grupos.forEach((g, i) => pass.setBindGroup(i, g));
    pass.draw(3);          // un triángulo que no cubre nada útil
  }
  pass.end();
  device.queue.submit([encoder.finish()]);
  await device.queue.onSubmittedWorkDone();

  dummy.destroy();
  dummyDepth.destroy();
}
