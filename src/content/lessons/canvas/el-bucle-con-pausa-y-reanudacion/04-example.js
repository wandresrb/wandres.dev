let id = 0;

function arrancar() {
  if (id) return;                     // ya esta corriendo
  anterior = null;
  id = requestAnimationFrame(marco);
}

function parar() {
  if (!id) return;
  cancelAnimationFrame(id);
  id = 0;
}

function marco(ahora) {
  if (anterior === null) anterior = ahora;
  const dt = Math.min(50, ahora - anterior);
  anterior = ahora;
  actualizar(mundo, dt);
  dibujar(ctx, mundo);
  id = requestAnimationFrame(marco);   // reasignar SIEMPRE
}
