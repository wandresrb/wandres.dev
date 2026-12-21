function rutaValida(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  try {
    return p.getTotalLength() > 0;
  } catch {
    return false;
  }
}
