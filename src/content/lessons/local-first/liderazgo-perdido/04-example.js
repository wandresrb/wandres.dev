document.addEventListener('freeze', () => {
  // Ultimo instante de ejecucion antes de quedar detenida
  soltarLoQueNoDebaSobrevivir();
});

document.addEventListener('resume', () => {
  // Volvemos a la vida: nada de lo que creiamos sigue siendo necesariamente cierto
  revalidarLiderazgo();
});

addEventListener('pageshow', (ev) => {
  if (ev.persisted) revalidarLiderazgo();   // veniamos de la cache de navegacion
});

if (document.wasDiscarded) reconstruirEstado();
