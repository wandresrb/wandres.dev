const PASO = 1 / 120;                   // segundos por paso de simulacion
const MAX_PASOS = 5;                    // techo por fotograma
let acumulador = 0;

function marco(ahora) {
  const dt = Math.min(50, ahora - anterior) / 1000;
  anterior = ahora;
  acumulador += dt;

  let pasos = 0;
  while (acumulador >= PASO && pasos < MAX_PASOS) {
    simular(mundo, PASO);               // siempre el mismo delta
    acumulador -= PASO;
    pasos++;
  }
  if (pasos === MAX_PASOS) acumulador = 0;    // descartar el retraso acumulado

  const alfa = acumulador / PASO;             // resto para interpolar al dibujar
  dibujar(ctx, mundo, alfa);
  requestAnimationFrame(marco);
}
