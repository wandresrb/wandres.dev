/** Pide solo las features que el adaptador ofrece de verdad. */
function negociarFeatures(
  adapter: GPUAdapter,
  deseadas: GPUFeatureName[],
): GPUFeatureName[] {
  return deseadas.filter((f) => adapter.features.has(f));
}

const deseadas: GPUFeatureName[] = [
  'timestamp-query',
  'shader-f16',
  'float32-filterable',
  'texture-compression-bc',
  'texture-compression-astc',
];

const device = await adapter.requestDevice({
  label: 'dispositivo-principal',
  requiredFeatures: negociarFeatures(adapter, deseadas),
});
