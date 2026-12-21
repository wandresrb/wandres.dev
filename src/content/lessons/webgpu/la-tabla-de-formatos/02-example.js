const deseadas = ['float32-filterable', 'rg11b10ufloat-renderable',
                  'texture-formats-tier1'];
const device = await adapter.requestDevice({
  requiredFeatures: deseadas.filter((f) => adapter.features.has(f)),
});
// Después, el código consulta device.features y elige la ruta correspondiente.
