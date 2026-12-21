const cmpSombra = device.createSampler({
  label: 'comparacion sombras',
  compare: 'less',              // el fragmento está iluminado si su z es menor
  magFilter: 'linear',
  minFilter: 'linear',
  addressModeU: 'clamp-to-edge',
  addressModeV: 'clamp-to-edge',
});
