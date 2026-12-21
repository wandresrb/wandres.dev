function crear(replica) {
  return { replica, reloj: 0, altas: new Map(), muertas: new Set() };
}

function nuevaEtiqueta(s) {
  s.reloj += 1;
  return s.replica + ":" + s.reloj;
}

function vivas(s, e) {
  const todas = s.altas.get(e);
  return todas ? [...todas].filter((t) => !s.muertas.has(t)) : [];
}

function anadir(s, e) {
  if (!s.altas.has(e)) s.altas.set(e, new Set());
  const t = nuevaEtiqueta(s);
  s.altas.get(e).add(t);
  return t;
}

function retirar(s, e) {
  for (const t of vivas(s, e)) s.muertas.add(t);   // solo lo observado
}

function contiene(s, e) {
  return vivas(s, e).length > 0;
}
