const adapter = await navigator.gpu.requestAdapter();
const tieneF16 = adapter.features.has('shader-f16');
const device = await adapter.requestDevice({
  requiredFeatures: tieneF16 ? ['shader-f16'] : [],
});
