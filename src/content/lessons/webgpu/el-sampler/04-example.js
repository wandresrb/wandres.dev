// El sampler de un suelo o de una pared vista en ángulo.
const anisotropico = device.createSampler({
  addressModeU: 'repeat', addressModeV: 'repeat',
  magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear',
  maxAnisotropy: 16,
});
