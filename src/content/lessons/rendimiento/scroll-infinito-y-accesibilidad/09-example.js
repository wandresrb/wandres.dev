function alCargarTanda(pagina, cursor) {
  const url = new URL(location.href);
  url.searchParams.set('pagina', String(pagina));
  if (cursor) url.searchParams.set('desde', cursor);
  // replaceState, no pushState: no queremos que el boton de atras
  // recorra tanda por tanda.
  history.replaceState({ pagina, cursor }, '', url);
}
