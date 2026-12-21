const CSS_GRAFICO = `
  .eje line { stroke: #313244; }
  .eje text { fill: #a6adc8; font: 11px system-ui, sans-serif; }
  .barra { fill: #89b4fa; }
  .linea { fill: none; stroke: #a6e3a1; stroke-width: 2; }
`;

function serializarConEstilos(svgEl, css) {
  const clon = svgEl.cloneNode(true);
  clon.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const est = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  est.textContent = css;
  clon.insertBefore(est, clon.firstChild);
  return new XMLSerializer().serializeToString(clon);
}
