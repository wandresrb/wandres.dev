const adapter = await navigator.gpu.requestAdapter();
const opcionales = ['texture-formats-tier2', 'texture-formats-tier1',
                    'bgra8unorm-storage', 'float32-filterable'];
const device = await adapter.requestDevice({
  requiredFeatures: opcionales.filter((f) => adapter.features.has(f)),
});
