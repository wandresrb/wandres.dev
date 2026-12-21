// 1. El descriptor describe el TIPO de pass en el que va a poder ejecutarse.
const codificador = device.createRenderBundleEncoder({
  label: 'mobiliario estatico',
  colorFormats: [navigator.gpu.getPreferredCanvasFormat()],
  depthStencilFormat: 'depth32float',
  sampleCount: 4,
  depthReadOnly: false,
  stencilReadOnly: false,
});

// 2. Se graban los comandos. Esto ocurre UNA vez, no por fotograma.
codificador.setPipeline(pipelineOpaco);
codificador.setBindGroup(0, grupoEscena);
codificador.setVertexBuffer(0, megaVertices);
codificador.setIndexBuffer(megaIndices, 'uint32');
for (const lote of lotesEstaticos) {
  codificador.setBindGroup(1, lote.grupoMaterial);
  codificador.drawIndexed(lote.numIndices, lote.numInstancias,
                          lote.primerIndice, lote.primerVertice);
}

// 3. finish devuelve un objeto inmutable que se guarda.
const bundle = codificador.finish({ label: 'mobiliario estatico' });

// 4. Cada fotograma, una sola llamada.
function fotograma() {
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass(descriptorRender);
  pass.executeBundles([bundle]);
  pass.end();
  device.queue.submit([encoder.finish()]);
}
