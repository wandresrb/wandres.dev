const img = document.querySelector('.galeria img');
console.log({
  elegido: img.currentSrc,
  anchoFichero: img.naturalWidth,
  anchoPintado: img.getBoundingClientRect().width,
  dpr: window.devicePixelRatio,
  factor: img.naturalWidth / (img.getBoundingClientRect().width * window.devicePixelRatio),
});
