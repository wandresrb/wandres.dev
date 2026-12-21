// Esquema del ciclo, sin dependencias rastreadas
function ciclo(estadoNuevo) {
  const arbolNuevo = render(estadoNuevo);   // reconstruye la descripcion entera
  const parches = diff(arbolAnterior, arbolNuevo);
  aplicar(parches);                          // toca el mundo real
  arbolAnterior = arbolNuevo;
}
