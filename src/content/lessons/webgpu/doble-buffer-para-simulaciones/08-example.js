let actual = 0;

function frame() {
  device.queue.writeBuffer(bufferParams, 0, params);

  const encoder = device.createCommandEncoder();

  const cp = encoder.beginComputePass();
  cp.setPipeline(pipelineSim);
  cp.setBindGroup(0, grupos[actual]);
  cp.dispatchWorkgroups(Math.ceil(numParticulas / 64));
  cp.end();

  // Tras el dispatch, el estado nuevo está en buffers[1 - actual].
  const rp = encoder.beginRenderPass(descriptorPass);
  rp.setPipeline(pipelineDibujo);
  rp.setVertexBuffer(0, buffers[1 - actual]);   // el recién escrito
  rp.draw(4, numParticulas);
  rp.end();

  device.queue.submit([encoder.finish()]);
  actual = 1 - actual;
  requestAnimationFrame(frame);
}
