const destino = textura.createView({
  baseMipLevel: nivel,
  mipLevelCount: 1,
  dimension: '2d',
});
const pass = encoder.beginRenderPass({
  colorAttachments: [{ view: destino, loadOp: 'clear', storeOp: 'store' }],
});
