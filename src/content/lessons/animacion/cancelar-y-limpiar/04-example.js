let id = null;

function frame(ts) {
  dibujar(ts);
  id = requestAnimationFrame(frame);      // el identificador cambia cada frame
}

function arrancar() { id = requestAnimationFrame(frame); }
function parar() { cancelAnimationFrame(id); id = null; }
