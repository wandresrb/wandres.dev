// 320 ms de procesamiento, todo antes del primer pintado
filtro.addEventListener('change', (e) => {
  analitica.evento('filtro_cambiado', { valor: e.target.value });   // diferible, 25 ms
  localStorage.setItem('ultimoFiltro', e.target.value);             // diferible, 8 ms
  const resultado = filtrarYOrdenar(productos, e.target.value);     // esencial, 180 ms
  renderizarLista(resultado);                                       // esencial, 95 ms
  actualizarContador(resultado.length);                             // visual, 1 ms
  precargarSiguientePagina(resultado);                              // diferible, 12 ms
});
