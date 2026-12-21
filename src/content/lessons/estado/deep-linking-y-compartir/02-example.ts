// cambio relevante: el usuario querria poder deshacerlo con el boton atras
function aplicarFiltro(clave: string, valor: string) {
  const p = new URLSearchParams(location.search);
  p.set(clave, valor);
  p.set('page', '1');                          // un filtro nuevo reinicia la pagina
  history.pushState(null, '', `?${p}`);        // deja un punto de retorno
}

// cambio de alta frecuencia: no debe ensuciar la pila con una entrada por evento
function moverDeslizador(valor: number) {
  const p = new URLSearchParams(location.search);
  p.set('precio', String(valor));
  history.replaceState(null, '', `?${p}`);     // reemplaza, no empuja
}
