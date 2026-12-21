function cajaDeD(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  svg.appendChild(p);
  document.body.appendChild(svg);
  const b = p.getBBox();                       // exige estar en el documento
  svg.remove();
  return { x: b.x, y: b.y, ancho: b.width, alto: b.height };
}
