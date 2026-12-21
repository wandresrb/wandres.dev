// En vez de que un efecto reaccione
function seleccionarPagina(n) {
  lote(() => { pagina.set(n); seleccion.set([]); });
}
