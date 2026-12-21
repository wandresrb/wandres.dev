async function cargarLista(url) {
  const img = new Image();
  img.src = url;
  try { await img.decode(); return img; }
  catch { throw new Error('Imagen inválida o no disponible: ' + url); }
}
