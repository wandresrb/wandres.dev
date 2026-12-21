function estaContaminado(canvas) {
  try { canvas.getContext('2d').getImageData(0, 0, 1, 1); return false; }
  catch { return true; }
}
