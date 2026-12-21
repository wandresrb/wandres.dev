const device = await adapter.requestDevice();
const formato = navigator.gpu.getPreferredCanvasFormat();

const vistas = ['#sup', '#frente', '#lado', '#persp'].map((sel) => {
  const canvas = document.querySelector(sel);
  const ctx = canvas.getContext('webgpu');
  ctx.configure({ device, format: formato, alphaMode: 'opaque' });
  return { canvas, ctx };
});

// Un solo encoder, cuatro pases, un solo submit.
const encoder = device.createCommandEncoder();
for (const v of vistas) {
  const pase = encoder.beginRenderPass({
    colorAttachments: [{
      view: v.ctx.getCurrentTexture().createView(),
      clearValue: { r: 0.04, g: 0.04, b: 0.06, a: 1 },
      loadOp: 'clear',
      storeOp: 'store',
    }],
  });
  // ... dibujar la escena con la camara de esta vista
  pase.end();
}
device.queue.submit([encoder.finish()]);
