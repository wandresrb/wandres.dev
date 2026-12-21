const layoutSombra = device.createPipelineLayout({
  label: 'sombras',
  bindGroupLayouts: [
    layoutFrame,   // @group(0), sí lo usa
    null,          // @group(1) vacío: el pass de sombras no lee materiales
    layoutObjeto,  // @group(2), sí lo usa
  ],
});
