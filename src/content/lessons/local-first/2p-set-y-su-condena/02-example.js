function crear() {
  return { altas: new Set(), bajas: new Set() };
}

function anadir(s, e) {
  s.altas.add(e);
  return s;
}

function retirar(s, e) {
  s.bajas.add(e);
  return s;
}

function contiene(s, e) {
  return s.altas.has(e) && !s.bajas.has(e);
}

function valor(s) {
  return new Set([...s.altas].filter((e) => !s.bajas.has(e)));
}

function mezclar(a, b) {
  return {
    altas: new Set([...a.altas, ...b.altas]),
    bajas: new Set([...a.bajas, ...b.bajas]),
  };
}
