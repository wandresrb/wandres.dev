const muestreador = device.createSampler({
  label: 'material',
  magFilter: 'linear',
  minFilter: 'linear',
  mipmapFilter: 'linear',      // sin esto, saltos visibles entre niveles
  maxAnisotropy: 8,            // exige los tres filtros en 'linear'
});
