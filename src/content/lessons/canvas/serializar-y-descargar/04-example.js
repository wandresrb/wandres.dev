const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-linecap',
               'stroke-linejoin', 'stroke-dasharray', 'opacity', 'font-family',
               'font-size', 'font-weight', 'text-anchor'];

function fijarEstilos(origen, destino) {
  const nodosO = [origen, ...origen.querySelectorAll('*')];
  const nodosD = [destino, ...destino.querySelectorAll('*')];
  nodosO.forEach((n, i) => {
    const cs = getComputedStyle(n);
    for (const p of PROPS) {
      const v = cs.getPropertyValue(p);
      if (v) nodosD[i].setAttribute(p, v);
    }
  });
}
