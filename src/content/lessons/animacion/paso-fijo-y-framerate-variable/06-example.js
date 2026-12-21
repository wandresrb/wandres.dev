const PASO = 1 / 120;        // segundos por paso de simulacion
const DT_MAX = 0.25;         // tope del delta real
const MAX_PASOS = 8;         // tope de pasos por frame

let anterior = null;
let acumulador = 0;

let estado = { x: 0, v: 0 };
let estadoPrevio = { ...estado };

function simular(s, dt) {
  const gravedad = 900;
  const v = s.v + gravedad * dt;
  const x = s.x + v * dt;
  return x > 400 ? { x: 400, v: -v * 0.7 } : { x, v };
}

function frame(ts) {
  if (anterior === null) anterior = ts;
  const dt = Math.min((ts - anterior) / 1000, DT_MAX);
  anterior = ts;

  acumulador += dt;

  let pasos = 0;
  while (acumulador >= PASO && pasos < MAX_PASOS) {
    estadoPrevio = estado;
    estado = simular(estado, PASO);
    acumulador -= PASO;
    pasos++;
  }
  if (pasos === MAX_PASOS) acumulador = 0;    // descartamos el retraso irrecuperable

  const alfa = acumulador / PASO;
  const x = estadoPrevio.x + (estado.x - estadoPrevio.x) * alfa;
  pelota.style.transform = `translateY(${x.toFixed(2)}px)`;

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
