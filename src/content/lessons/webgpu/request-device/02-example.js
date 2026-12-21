const device = await adapter.requestDevice({
  label: 'dispositivo principal',
  requiredFeatures: ['timestamp-query'],
  requiredLimits: { maxStorageBufferBindingSize: 268435456 },
  defaultQueue: { label: 'cola principal' },
});
