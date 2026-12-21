// Cinematica: el estado es el tiempo, y punto.
function bezierEnT(t, duracion, desde, hasta, curva) {
  const p = Math.min(1, t / duracion);
  return desde + (hasta - desde) * curva(p);
}

// Dinamica: el estado es la posicion Y la velocidad.
// El objetivo puede cambiar en cualquier momento sin reiniciar nada.
function pasoMuelle(estado, objetivo, k, c, m, dt) {
  const fuerzaMuelle = -k * (estado.x - objetivo);
  const fuerzaAmort  = -c * estado.v;
  const a = (fuerzaMuelle + fuerzaAmort) / m;
  const v = estado.v + a * dt;
  const x = estado.x + v * dt;
  return { x, v };
}
