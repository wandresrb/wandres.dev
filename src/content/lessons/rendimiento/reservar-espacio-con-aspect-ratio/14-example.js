const sospechosos = [...document.querySelectorAll('img, iframe, video, embed, object')]
  .filter((el) => {
    const tieneAtributos = el.hasAttribute('width') && el.hasAttribute('height');
    const ar = getComputedStyle(el).aspectRatio;
    const tieneRatio = ar && ar !== 'auto';
    const alturaFija = getComputedStyle(el).blockSize !== 'auto';
    return !(tieneAtributos || tieneRatio || alturaFija);
  });

console.table(sospechosos.map((el) => ({
  etiqueta: el.tagName.toLowerCase(),
  clase: el.className.slice(0, 30),
  recurso: (el.currentSrc || el.src || '').split('/').pop()?.slice(0, 40),
  visible: el.getBoundingClientRect().top < innerHeight,
})));
