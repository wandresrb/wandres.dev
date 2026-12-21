// La entrada guarda su ultima escritura y su ultima baja, ambas con contexto causal
function fusionarEntrada(a, b) {
  const escritura = a.escritura && b.escritura ? fusionarLWW(a.escritura, b.escritura)
    : a.escritura ?? b.escritura;
  const baja = a.baja && b.baja ? mayor(a.baja, b.baja) : a.baja ?? b.baja;
  return { escritura, baja };
}

// Gana la escritura: la baja solo se aplica si domino causalmente a la escritura
function visible(entrada) {
  if (!entrada.baja) return true;
  if (!entrada.escritura) return false;
  return !dominaOigual(entrada.baja.vv, entrada.escritura.vv);
}
