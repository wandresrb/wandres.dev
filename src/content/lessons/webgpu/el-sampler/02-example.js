const sampler = device.createSampler({
  label: 'trilineal repetido',
  addressModeU: 'repeat',       // por defecto 'clamp-to-edge'
  addressModeV: 'repeat',
  addressModeW: 'clamp-to-edge',
  magFilter: 'linear',          // por defecto 'nearest'
  minFilter: 'linear',          // por defecto 'nearest'
  mipmapFilter: 'linear',       // por defecto 'nearest'
  lodMinClamp: 0,               // por defecto 0
  lodMaxClamp: 32,              // por defecto 32
  maxAnisotropy: 1,             // por defecto 1
  // compare: undefined         -> sampler normal; si se pone, de comparación
});
