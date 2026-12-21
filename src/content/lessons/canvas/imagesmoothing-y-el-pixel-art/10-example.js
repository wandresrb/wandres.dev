function reducirPorPasos(origen, anchoFinal, altoFinal) {
  let actual = origen;
  let w = origen.width ?? origen.naturalWidth;
  let h = origen.height ?? origen.naturalHeight;

  while (w * 0.5 > anchoFinal && h * 0.5 > altoFinal) {
    w = Math.max(anchoFinal, Math.round(w * 0.5));
    h = Math.max(altoFinal, Math.round(h * 0.5));
    const paso = document.createElement('canvas');
    paso.width = w; paso.height = h;
    const c = paso.getContext('2d');
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(actual, 0, 0, w, h);
    if (actual !== origen) { actual.width = 0; actual.height = 0; }  // liberar
    actual = paso;
  }

  const fin = document.createElement('canvas');
  fin.width = anchoFinal; fin.height = altoFinal;
  const c = fin.getContext('2d');
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(actual, 0, 0, anchoFinal, altoFinal);
  if (actual !== origen) { actual.width = 0; actual.height = 0; }
  return fin;
}
