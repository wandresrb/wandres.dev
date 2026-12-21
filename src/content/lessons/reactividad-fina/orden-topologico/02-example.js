function alturaDe(nodo) {
  let h = 0;
  for (const f of nodo.fuentes) h = Math.max(h, (f.altura ?? 0) + 1);
  return h;
}

function seguirConAltura(fuente) {
  if (!Observador) return;
  Observador.fuentes.add(fuente);
  fuente.observadores.add(Observador);
  if ((fuente.altura ?? 0) >= Observador.altura) {
    Observador.altura = fuente.altura + 1;
    propagarAltura(Observador);       // los descendientes suben tambien
  }
}

function propagarAltura(nodo) {
  for (const o of nodo.observadores) {
    if (o.altura > nodo.altura) continue;
    o.altura = nodo.altura + 1;
    propagarAltura(o);
  }
}
