function anunciar(texto) {
  const region = document.getElementById('anuncio');
  region.textContent = '';                  // fuerza la re-lectura
  requestAnimationFrame(() => (region.textContent = texto));
}

anunciar('20 resultados mas cargados. 120 de 1240.');
