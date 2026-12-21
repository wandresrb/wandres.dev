const adapter = await navigator.gpu?.requestAdapter();
if (!adapter) throw new Error('Sin adaptador WebGPU');

console.log('features del adaptador:', [...adapter.features].sort());
console.log('¿f16?', adapter.features.has('shader-f16'));
