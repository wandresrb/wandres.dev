createEffect(() => {
  const consulta = busqueda();              // dispara: reaccionamos al buscar
  const pag = untrack(() => pagina());      // contexto: no queremos disparar al paginar aqui
  fetchResultados(consulta, pag);
});
