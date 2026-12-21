// Grabado una vez: un comando por lote, argumentos en memoria.
const codificador = device.createRenderBundleEncoder({
  colorFormats: [formato],
  depthStencilFormat: 'depth32float',
});
codificador.setPipeline(pipeline);
codificador.setBindGroup(0, grupoEscena);
codificador.setVertexBuffer(0, megaVertices);
codificador.setIndexBuffer(megaIndices, 'uint32');
for (let i = 0; i < numLotes; i++) {
  codificador.drawIndexedIndirect(argumentos, i * 20);
}
const bundleEscena = codificador.finish({ label: 'escena completa' });

// Cada fotograma: el compute reescribe los argumentos, el bundle no cambia.
function fotograma() {
  const encoder = device.createCommandEncoder();
  encoder.clearBuffer(contadores);
  const cull = encoder.beginComputePass();
  // ... seleccion y preparacion de argumentos ...
  cull.end();

  const pass = encoder.beginRenderPass(descriptorRender);
  pass.executeBundles([bundleEscena]);
  pass.end();
  device.queue.submit([encoder.finish()]);
}
