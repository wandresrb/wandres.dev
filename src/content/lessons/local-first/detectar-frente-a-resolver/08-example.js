// El colapso: la deteccion existe pero se consume en el acto y no deja rastro
function guardar(clave, valor, ts) {
  const actual = tabla.get(clave);
  if (!actual || ts > actual.ts) tabla.set(clave, { valor, ts }); // decidido y olvidado
}
