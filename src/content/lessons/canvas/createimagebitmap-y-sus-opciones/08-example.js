const bitmap = await createImageBitmap(fuente, {
  imageOrientation: 'from-image',    // 'from-image' | 'flipY' | 'none'
  premultiplyAlpha: 'default',       // 'none' | 'premultiply' | 'default'
  colorSpaceConversion: 'default',   // 'none' | 'default'
  resizeWidth: 256,
  resizeHeight: 256,
  resizeQuality: 'high',             // 'pixelated' | 'low' | 'medium' | 'high'
});
