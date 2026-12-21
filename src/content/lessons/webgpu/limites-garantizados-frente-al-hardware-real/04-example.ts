const adapter = await navigator.gpu?.requestAdapter();
if (!adapter) throw new Error('Sin adaptador WebGPU');

const requiredLimits: Record<string, number> = {};

// Quiero buffers de hasta 512 MiB, pero solo si el adaptador llega.
const deseado = 512 * 1024 * 1024;
if (adapter.limits.maxBufferSize >= deseado) {
  requiredLimits.maxBufferSize = deseado;
  requiredLimits.maxStorageBufferBindingSize = deseado;
}

// Quiero workgroups de 512 invocaciones si se puede.
if (adapter.limits.maxComputeInvocationsPerWorkgroup >= 512) {
  requiredLimits.maxComputeInvocationsPerWorkgroup = 512;
  requiredLimits.maxComputeWorkgroupSizeX = 512;
}

const device = await adapter.requestDevice({
  label: 'dispositivo-principal',
  requiredLimits,
});

// A partir de aquí, la fuente de verdad es device.limits y solo device.limits.
const tamMaximoBuffer = device.limits.maxBufferSize;
