// Inventario de espaciados, radios, sombras y transiciones realmente usados
(() => {
  const inventario = {
    espaciados: new Map(),
    radios: new Map(),
    sombras: new Map(),
    transiciones: new Map(),
    zIndex: new Map()
  };

  const anota = (mapa, valor) => {
    if (!valor || valor === 'none' || valor === '0px' || valor === 'auto' || valor === 'normal') return;
    mapa.set(valor, (mapa.get(valor) || 0) + 1);
  };

  for (const el of document.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    for (const p of ['paddingTop', 'paddingLeft', 'marginTop', 'marginLeft', 'gap']) anota(inventario.espaciados, s[p]);
    anota(inventario.radios, s.borderRadius);
    anota(inventario.sombras, s.boxShadow);
    anota(inventario.transiciones, s.transitionDuration + ' ' + s.transitionTimingFunction);
    if (s.zIndex !== 'auto') anota(inventario.zIndex, s.zIndex);
  }

  const informar = (nombre, mapa, limite = 20) => {
    const filas = [...mapa].sort((a, b) => b[1] - a[1])
      .map(([valor, veces]) => ({ valor: String(valor).slice(0, 56), veces }));
    console.group(nombre + ': ' + mapa.size + ' valores distintos');
    console.table(filas.slice(0, limite));
    console.groupEnd();
    if (mapa.size > limite) console.warn('  Demasiados valores distintos de ' + nombre + '. Candidato a consolidar.');
  };

  informar('Espaciados', inventario.espaciados);
  informar('Radios de borde', inventario.radios, 8);
  informar('Sombras', inventario.sombras, 8);
  informar('Transiciones', inventario.transiciones, 10);
  informar('Valores de z-index', inventario.zIndex, 15);
})();
