const VELOCIDAD_ORBITA = 1.2;   // radianes por segundo
const VELOCIDAD_ZOOM = 2.5;

function aplicarTeclado(dt) {
  if (teclas.has('ArrowLeft')) orbita.theta -= VELOCIDAD_ORBITA * dt;
  if (teclas.has('ArrowRight')) orbita.theta += VELOCIDAD_ORBITA * dt;
  if (teclas.has('ArrowUp')) orbita.phi = Math.max(0.1, orbita.phi - VELOCIDAD_ORBITA * dt);
  if (teclas.has('ArrowDown')) orbita.phi = Math.min(Math.PI - 0.1, orbita.phi + VELOCIDAD_ORBITA * dt);
  if (teclas.has('+')) orbita.radio = Math.max(1, orbita.radio - VELOCIDAD_ZOOM * dt);
  if (teclas.has('-')) orbita.radio = Math.min(20, orbita.radio + VELOCIDAD_ZOOM * dt);
}
