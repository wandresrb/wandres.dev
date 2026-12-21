function aBlob(lienzo, opciones) {
  if (lienzo.convertToBlob) return lienzo.convertToBlob(opciones);
  return new Promise(r => lienzo.toBlob(r, opciones?.type, opciones?.quality));
}
