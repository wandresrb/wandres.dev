// Los caracteres unicos que hay que conservar
function caracteresDe(svgTexto) {
  const textos = svgTexto.match(/<text[\s\S]*?<\/text>/g) ?? [];
  const soloTexto = textos.join('').replace(/<[^>]+>/g, '');
  return [...new Set(soloTexto)].sort().join('');
}
