const bitmap = await createImageBitmap(blob, { premultiplyAlpha: 'premultiply' });

const textura = device.createTexture({
  label: 'sprite',
  size: [bitmap.width, bitmap.height],
  format: 'rgba8unorm-srgb',
  usage: GPUTextureUsage.TEXTURE_BINDING
       | GPUTextureUsage.COPY_DST
       | GPUTextureUsage.RENDER_ATTACHMENT,
});

device.queue.copyExternalImageToTexture(
  { source: bitmap, flipY: false },
  { texture: textura, premultipliedAlpha: true },
  [bitmap.width, bitmap.height],
);
