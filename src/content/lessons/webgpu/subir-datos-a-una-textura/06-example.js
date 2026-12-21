const bitmap = await createImageBitmap(blob);

device.queue.copyExternalImageToTexture(
  { source: bitmap, origin: [0, 0], flipY: false },
  { texture, mipLevel: 0, origin: [0, 0, 0],
    colorSpace: 'srgb', premultipliedAlpha: false },
  [bitmap.width, bitmap.height],
);
