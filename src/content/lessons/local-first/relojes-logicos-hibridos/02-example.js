function crearHibrido(ahora = () => Date.now()) {
  return { l: 0, c: 0, ahora };
}

// Evento local o envio de mensaje
function sellar(r) {
  const pt = r.ahora();
  const anterior = r.l;
  r.l = Math.max(anterior, pt);
  r.c = r.l === anterior ? r.c + 1 : 0; // si el fisico no avanzo, desempata el contador
  return { l: r.l, c: r.c };
}

// Recepcion de un mensaje sellado
function alRecibir(r, m) {
  const pt = r.ahora();
  const anterior = r.l;
  r.l = Math.max(anterior, m.l, pt);
  if (r.l === anterior && r.l === m.l) r.c = Math.max(r.c, m.c) + 1;
  else if (r.l === anterior) r.c = r.c + 1;
  else if (r.l === m.l) r.c = m.c + 1;
  else r.c = 0; // el reloj fisico adelanto a ambos: el contador se reinicia
  return { l: r.l, c: r.c };
}

function comparar(a, b) {
  return a.l - b.l || a.c - b.c; // orden lexicografico
}
