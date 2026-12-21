context.configure({
  device,
  format: 'bgra8unorm',
  viewFormats: ['bgra8unorm-srgb'],
});

// Vista con el formato de la configuracion: valores crudos.
const vistaCruda = context.getCurrentTexture().createView();

// Vista con conversion automatica a sRGB al escribir.
const vistaSrgb = context.getCurrentTexture().createView({
  format: 'bgra8unorm-srgb',
});
