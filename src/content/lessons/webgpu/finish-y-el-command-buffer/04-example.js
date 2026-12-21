const bundleEncoder = device.createRenderBundleEncoder({
  label: 'geometria estatica',
  colorFormats: [FORMATO_CANVAS],
  depthStencilFormat: 'depth24plus',
});
bundleEncoder.setPipeline(pipeline);
bundleEncoder.setBindGroup(0, grupoEscena);
bundleEncoder.setVertexBuffer(0, vertices);
bundleEncoder.draw(cuenta);
const bundle = bundleEncoder.finish();

// En cada fotograma, dentro de un pase compatible:
pase.executeBundles([bundle]);
