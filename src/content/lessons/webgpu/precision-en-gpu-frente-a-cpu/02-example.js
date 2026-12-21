const adapter = await navigator.gpu.requestAdapter();
const soportaF16 = adapter.features.has('shader-f16');
const device = await adapter.requestDevice({
  requiredFeatures: soportaF16 ? ['shader-f16'] : [],
});
