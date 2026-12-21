let id = null;

function frame(ts) {
  // ts es un DOMHighResTimeStamp, en la misma escala que performance.now()
  dibujar(ts);
  id = requestAnimationFrame(frame);
}

id = requestAnimationFrame(frame);
