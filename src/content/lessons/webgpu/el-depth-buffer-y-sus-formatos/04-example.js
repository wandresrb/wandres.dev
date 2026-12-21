// 1. La textura. Se recrea cada vez que cambia el tamano del canvas.
let depthTexture = device.createTexture({
  label: 'depth',
  size: [canvas.width, canvas.height],
  format: 'depth32float',
  usage: GPUTextureUsage.RENDER_ATTACHMENT,
});

// 2. El pipeline. El formato debe coincidir con el de la textura.
const pipeline = device.createRenderPipeline({
  label: 'opacos',
  layout: 'auto',
  vertex: { module, entryPoint: 'vs' },
  fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: {
    format: 'depth32float',
    depthWriteEnabled: true,
    depthCompare: 'less',
  },
});

// 3. El render pass, cada fotograma.
function frame() {
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass({
    colorAttachments: [{
      view: context.getCurrentTexture().createView(),
      clearValue: { r: 0.07, g: 0.07, b: 0.11, a: 1 },
      loadOp: 'clear',
      storeOp: 'store',
    }],
    depthStencilAttachment: {
      view: depthTexture.createView(),
      depthClearValue: 1.0,
      depthLoadOp: 'clear',
      depthStoreOp: 'discard',
    },
  });
  pass.setPipeline(pipeline);
  pass.draw(3);
  pass.end();
  device.queue.submit([encoder.finish()]);
}
