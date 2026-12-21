async function aPng(svgEl, css, escala = 2) {
  const cadena = serializarConEstilos(svgEl, css);
  const vb = svgEl.viewBox.baseVal;
  const w = vb.width  || svgEl.clientWidth;
  const h = vb.height || svgEl.clientHeight;

  const blob = new Blob([cadena], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = new Image();
    img.decoding = 'sync';
    const cargada = new Promise((ok, err) => {
      img.onload = () => ok();
      img.onerror = () => err(new Error('el SVG no se ha podido cargar como imagen'));
    });
    img.src = url;
    await cargada;

    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(w * escala);
    lienzo.height = Math.round(h * escala);
    const ctx = lienzo.getContext('2d');
    ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height);

    return await new Promise(r => lienzo.toBlob(r, 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}
