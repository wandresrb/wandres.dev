const NS = 'http://www.w3.org/2000/svg';
const M = { arriba: 16, dcha: 96, abajo: 32, izda: 48 };

function montar(caja) {
  const lienzo = caja.querySelector('.gr-datos');
  const svg = caja.querySelector('.gr-encima');
  const ctx = lienzo.getContext('2d');

  function dimensionar() {
    const { width: w, height: h } = caja.getBoundingClientRect();
    const dpr = devicePixelRatio;

    // Capa de datos: buffer en pixeles de dispositivo
    lienzo.width = Math.round(w * dpr);
    lienzo.height = Math.round(h * dpr);
    // Una sola transformacion: escala del dispositivo mas el margen
    ctx.setTransform(dpr, 0, 0, dpr, M.izda * dpr, M.arriba * dpr);

    // Capa de encima: coordenadas CSS, uno a uno
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    return { w: w - M.izda - M.dcha, h: h - M.arriba - M.abajo };
  }

  return { lienzo, svg, ctx, dimensionar };
}
