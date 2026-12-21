// Familias 1 a 3: una vez, al arrancar.
const adapter = await navigator.gpu.requestAdapter();
const device = await adapter.requestDevice();

const modulo = device.createShaderModule({ label: 'principal', code: wgsl });
const pipeline = device.createRenderPipeline({ /* ... */ });
const uniformes = device.createBuffer({
  size: 64,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});
const grupo = device.createBindGroup({ /* ... */ });

// Familia 4: cada fotograma, desechable.
function frame() {
  const encoder = device.createCommandEncoder();
  const pase = encoder.beginRenderPass({ /* ... */ });
  pase.setPipeline(pipeline);
  pase.setBindGroup(0, grupo);
  pase.draw(3);
  pase.end();
  device.queue.submit([encoder.finish()]);
  requestAnimationFrame(frame);
}
