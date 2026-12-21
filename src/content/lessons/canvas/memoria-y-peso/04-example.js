function complejidad(svg) {
  let n = 0;
  for (const p of svg.querySelectorAll('path')) {
    n += (p.getAttribute('d') || '').match(/[MLHVCSQTAZ]/gi)?.length ?? 0;
  }
  return n + svg.querySelectorAll('rect, circle, ellipse, line, polyline, polygon').length;
}
