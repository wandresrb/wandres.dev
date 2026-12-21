function frame() {
  const enc = device.createCommandEncoder();

  const cp = enc.beginComputePass();
  cp.setPipeline(pipeIntegrar);
  cp.setBindGroup(0, bgSim);
  cp.dispatchWorkgroups(Math.ceil(N / 64));
  cp.end();

  const rp = enc.beginRenderPass({
    colorAttachments: [{
      view: contexto.getCurrentTexture().createView(),
      loadOp: 'clear', storeOp: 'store',
      clearValue: { r: 0.02, g: 0.02, b: 0.04, a: 1 },
    }],
    depthStencilAttachment: {
      view: vistaProfundidad,
      depthLoadOp: 'clear', depthStoreOp: 'store', depthClearValue: 1.0,
    },
  });
  rp.setPipeline(pipelineRender);
  rp.setBindGroup(0, bgRender);      // el MISMO buffer que acaba de escribir
  rp.draw(6, N);                     // 6 vertices, N instancias
  rp.end();

  device.queue.submit([enc.finish()]);
  requestAnimationFrame(frame);
}
