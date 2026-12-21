const pedido = Math.min(512 * 1024 * 1024, adapter.limits.maxStorageBufferBindingSize);
const device = await adapter.requestDevice({
  requiredLimits: { maxStorageBufferBindingSize: pedido,
                    maxBufferSize: Math.min(pedido, adapter.limits.maxBufferSize) },
});
