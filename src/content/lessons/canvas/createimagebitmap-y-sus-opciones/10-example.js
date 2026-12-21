async function miniatura(blob, lado = 200) {
  return createImageBitmap(blob, {
    resizeWidth: lado,
    resizeHeight: lado,
    resizeQuality: 'high',
  });
}
