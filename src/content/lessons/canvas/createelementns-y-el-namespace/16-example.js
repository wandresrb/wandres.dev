function desdeCadena(marcado) {
  const doc = new DOMParser().parseFromString(
    `<svg xmlns="${NS}">${marcado}</svg>`, 'image/svg+xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error('SVG mal formado: ' + err.textContent);
  return [...doc.documentElement.childNodes]
    .map(n => document.importNode(n, true));
}
