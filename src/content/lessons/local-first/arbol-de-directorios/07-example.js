async function asegurarRuta(raiz, ruta) {
  let dir = raiz;
  for (const segmento of ruta.split('/').filter(Boolean)) {
    dir = await dir.getDirectoryHandle(segmento, { create: true });
  }
  return dir;
}

const destino = await asegurarRuta(raiz, 'adjuntos/2026/agosto');
