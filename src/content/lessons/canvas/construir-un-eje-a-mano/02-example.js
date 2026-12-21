const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, h = []) => {
  const e = document.createElementNS(NS, n);
  for (const [k, v] of Object.entries(a)) if (v != null) e.setAttribute(k, v);
  for (const c of h) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  return e;
};

function eje({ escala, marcas, orientacion = 'abajo', longitud = 6,
               formato = String, extension = 0 }) {
  const horizontal = orientacion === 'arriba' || orientacion === 'abajo';
  const signo = (orientacion === 'arriba' || orientacion === 'izquierda') ? -1 : 1;
  const [r0, r1] = escala.rango ? escala.rango() : [0, 0];

  const anclaje = horizontal ? 'middle' : (signo < 0 ? 'end' : 'start');
  const dy = orientacion === 'abajo' ? '0.71em'
           : orientacion === 'arriba' ? '0em' : '0.32em';

  const g = el('g', { class: `eje eje-${orientacion}`, 'font-size': 11,
                      fill: 'none', 'text-anchor': anclaje });

  // 1. Linea del dominio
  g.appendChild(el('path', {
    class: 'dominio',
    d: horizontal
      ? `M${r0} 0H${r1}`
      : `M0 ${r0}V${r1}`,
    stroke: 'currentColor',
    'shape-rendering': 'crispEdges',
  }));

  for (const m of marcas) {
    const p = escala(m);
    const grupo = el('g', {
      class: 'marca',
      transform: horizontal ? `translate(${p},0)` : `translate(0,${p})`,
    });

    // 2. Marca
    grupo.appendChild(el('line', {
      [horizontal ? 'y2' : 'x2']: signo * longitud,
      stroke: 'currentColor',
      'shape-rendering': 'crispEdges',
    }));

    // 4. Rejilla, si se pide
    if (extension) {
      grupo.appendChild(el('line', {
        class: 'rejilla',
        [horizontal ? 'y2' : 'x2']: -signo * extension,
        stroke: 'currentColor',
        'stroke-opacity': 0.15,
        'shape-rendering': 'crispEdges',
      }));
    }

    // 3. Etiqueta
    grupo.appendChild(el('text', {
      [horizontal ? 'y' : 'x']: signo * (longitud + 4),
      dy,
      fill: 'currentColor',
    }, [formato(m)]));

    g.appendChild(grupo);
  }
  return g;
}
