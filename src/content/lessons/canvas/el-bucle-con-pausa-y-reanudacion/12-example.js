const bucle = new Bucle({
  elemento: canvas,
  actualizar: dt => actualizarMundo(mundo, dt),
  dibujar: () => dibujarMundo(ctx, mundo),
});

// Editor: quieto salvo que algo cambie
canvas.addEventListener('pointermove', e => {
  if (actualizarResaltado(e)) bucle.invalidar();
});

// Hay una transicion viva: animar hasta que termine
function empezarTransicion() {
  mundo.transicion = crearTransicion(0, 1, 0.3);
  bucle.animar(true);
}
function alTerminarTransicion() {
  bucle.animar(false);
  bucle.invalidar();               // un ultimo fotograma con el estado final
}
