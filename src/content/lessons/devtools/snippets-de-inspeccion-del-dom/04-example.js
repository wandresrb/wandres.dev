// Todos los contextos de apilamiento de la pagina
(() => {
  const crea = el => {
    const s = getComputedStyle(el);
    if (el === document.documentElement) return 'raiz';
    if (s.position !== 'static' && s.zIndex !== 'auto') return 'position + z-index';
    if (s.position === 'fixed' || s.position === 'sticky') return 'position ' + s.position;
    if (s.transform !== 'none') return 'transform';
    if (s.filter !== 'none') return 'filter';
    if (s.backdropFilter && s.backdropFilter !== 'none') return 'backdrop-filter';
    if (s.perspective !== 'none') return 'perspective';
    if (parseFloat(s.opacity) < 1) return 'opacity';
    if (s.mixBlendMode !== 'normal') return 'mix-blend-mode';
    if (s.isolation === 'isolate') return 'isolation';
    if (s.willChange.split(',').some(p => ['transform', 'opacity', 'filter'].includes(p.trim()))) return 'will-change';
    if (s.contain.includes('paint') || s.contain.includes('layout') || s.contain === 'strict' || s.contain === 'content') return 'contain';
    return null;
  };
  const filas = [];
  for (const el of document.querySelectorAll('*')) {
    const motivo = crea(el);
    if (motivo) {
      let profundidad = 0;
      for (let n = el; n.parentElement; n = n.parentElement) profundidad++;
      filas.push({
        elemento: el.tagName.toLowerCase() + (el.id ? '#' + el.id : ''),
        motivo,
        zIndex: getComputedStyle(el).zIndex,
        profundidad,
        nodo: el
      });
    }
  }
  console.table(filas);
  return filas;
})();
