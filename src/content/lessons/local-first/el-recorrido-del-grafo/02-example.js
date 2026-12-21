// El andamio efimero: identidades solo mientras dura la fusion
const interno = crearArbol(); // cada nodo conoce cuantos visibles cuelgan de el

function aplicarEvento(ev) {
  const idDestino = interno.identidadEnPosicion(ev.op.pos, ev.padres);
  const colocado = interno.insertarJunto(idDestino, ev.id, ev.op.texto);
  return interno.posicionVisibleDe(colocado); // indice en el estado final
}
