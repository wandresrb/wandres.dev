async function medirDecodificacion(url) {
  const blob = await (await fetch(url)).blob();
  const t0 = performance.now();
  const bitmap = await createImageBitmap(blob);
  const t1 = performance.now();
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  c.getContext('2d').drawImage(bitmap, 0, 0, 1, 1);
  const t2 = performance.now();
  bitmap.close();
  return {
    decodificar: +(t1 - t0).toFixed(2),
    subir: +(t2 - t1).toFixed(2),
    dimensiones: `${bitmap.width}×${bitmap.height}`,
  };
}
