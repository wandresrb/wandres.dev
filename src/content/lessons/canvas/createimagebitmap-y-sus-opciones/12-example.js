async function miniaturaProporcional(blob, ladoMax) {
  const previo = await createImageBitmap(blob);
  const escala = ladoMax / Math.max(previo.width, previo.height);
  const w = Math.round(previo.width * escala);
  const h = Math.round(previo.height * escala);
  previo.close();                       // liberar el grande cuanto antes
  return createImageBitmap(blob, { resizeWidth: w, resizeHeight: h,
                                   resizeQuality: 'high' });
}
