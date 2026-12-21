function bytesDeImagen(img) {
  return img.naturalWidth * img.naturalHeight * 4;
}
// Sumar todas las imagenes del documento
const total = [...document.images].reduce((a, i) => a + bytesDeImagen(i), 0);
console.log((total / 1048576).toFixed(1) + ' MB descomprimidos');
