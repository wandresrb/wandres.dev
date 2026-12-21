const PASO = 1 / 240;   // 4,17 ms: cuatro subpasos por frame a 60 Hz
const MAX_ACUM = 0.1;   // nunca simular mas de 100 ms de golpe

function crearMuelle({ x = 0, objetivo = 0, k = 200, c = 20, m = 1 }) {
  let s = { x, v: 0 };
  let acumulador = 0;

  return {
    get x() { return s.x; },
    get v() { return s.v; },
    set objetivo(valor) { objetivo = valor; },   // cambiar destino no reinicia nada

    avanzar(dt) {
      acumulador = Math.min(acumulador + dt, MAX_ACUM);
      while (acumulador >= PASO) {
        s = paso(s, objetivo, k, c, m, PASO);
        acumulador -= PASO;
      }
      return s;
    },
  };
}
