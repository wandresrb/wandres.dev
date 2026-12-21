const puedeStorage = device.features.has('bgra8unorm-storage');
context.configure({
  device,
  format,
  usage: puedeStorage
    ? GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.STORAGE_BINDING
    : GPUTextureUsage.RENDER_ATTACHMENT,
});
