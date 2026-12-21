// Elementos que sobresalen del ancho del documento
(() => {
  const limite = document.documentElement.clientWidth;
  const culpables = [...document.querySelectorAll('*')]
    .map(el => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && (r.right > limite + 1 || r.left < -1))
    .map(({ el, r }) => ({
      elemento: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') +
                (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''),
      izquierda: Math.round(r.left),
      derecha: Math.round(r.right),
      ancho: Math.round(r.width),
      nodo: el
    }));
  console.table(culpables.slice(0, 25));
  console.log('viewport:', limite, 'candidatos:', culpables.length);
  if (culpables.length) inspect(culpables[0].nodo);
  return culpables;
})();
