async function rutasDeSVG(url) {
  const texto = await (await fetch(url)).text();
  const doc = new DOMParser().parseFromString(texto, 'image/svg+xml');
  const raiz = doc.documentElement;
  const vb = (raiz.getAttribute('viewBox') || '0 0 24 24').split(/\s+/).map(Number);
  const rutas = [...doc.querySelectorAll('path')].map(p => ({
    ruta: new Path2D(p.getAttribute('d')),
    relleno: p.getAttribute('fill') || 'currentColor',
    trazo: p.getAttribute('stroke'),
    grosor: parseFloat(p.getAttribute('stroke-width') || '0'),
  }));
  return { rutas, viewBox: { x: vb[0], y: vb[1], ancho: vb[2], alto: vb[3] } };
}
