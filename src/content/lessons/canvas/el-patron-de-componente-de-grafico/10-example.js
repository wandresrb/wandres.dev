function montar(contenedor, datos, opciones = {}) {
  const m = opciones.margen ?? { arriba: 16, dcha: 16, abajo: 32, izda: 48 };
  const svg = el('svg', {
    role: 'img',
    preserveAspectRatio: 'xMidYMid meet',
    style: 'width:100%;height:100%;display:block',
  });
  contenedor.appendChild(svg);

  let pendiente = null;
  function dibujar(anchoTotal, altoTotal) {
    const dim = medidas(anchoTotal, altoTotal, m);
    if (dim.ancho <= 0 || dim.alto <= 0) return;
    renderizar(svg, especificar(datos, dim), m);
  }

  const ro = new ResizeObserver(entradas => {
    const e = entradas[0];
    // contentBoxSize evita leer el layout de nuevo
    const w = e.contentBoxSize?.[0]?.inlineSize ?? e.contentRect.width;
    const h = e.contentBoxSize?.[0]?.blockSize  ?? e.contentRect.height;
    cancelAnimationFrame(pendiente);
    pendiente = requestAnimationFrame(() => dibujar(w, h));
  });
  ro.observe(contenedor);

  return {
    actualizar(nuevos) {
      datos = nuevos;
      const { width, height } = contenedor.getBoundingClientRect();
      dibujar(width, height);
    },
    destruir() {
      ro.disconnect();
      cancelAnimationFrame(pendiente);
      svg.remove();
    },
  };
}
