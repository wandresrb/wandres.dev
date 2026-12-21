// Sustitucion basica para un icono monocromo
function aCurrentColor(svg, colorOriginal = '#1E1E1E') {
  const re = new RegExp(colorOriginal.replace('#', '#'), 'gi');
  return svg
    .replace(re, 'currentColor')
    .replace(/\sfill="none"(?=[^>]*<svg)/, '');   // el fill del raiz
}
