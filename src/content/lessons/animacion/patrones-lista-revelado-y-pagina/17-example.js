// Con nombres generados, asígnalos justo antes y quítalos despues:
// dos elementos con el mismo nombre a la vez rompen la transicion.
function irADetalle(tarjeta, id) {
  const portada = tarjeta.querySelector(".portada");
  portada.style.viewTransitionName = "portada-activa";

  const vt = document.startViewTransition(() => pintarDetalle(id));
  vt.finished.finally(() => {
    portada.style.viewTransitionName = "";
  });
}
