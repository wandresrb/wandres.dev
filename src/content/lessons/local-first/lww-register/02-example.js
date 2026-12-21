// Reloj hibrido del nivel 22: valor fisico anclado mas contador de desempate
function crearReloj(id, ahora = () => Date.now()) {
  return { id, l: 0, c: 0, ahora };
}

function sellar(r) {
  const previo = r.l;
  r.l = Math.max(previo, r.ahora());
  r.c = r.l === previo ? r.c + 1 : 0;
  return { l: r.l, c: r.c, id: r.id };
}

function observar(r, s) {
  const previo = r.l;
  r.l = Math.max(previo, s.l, r.ahora());
  if (r.l === previo && r.l === s.l) r.c = Math.max(r.c, s.c) + 1;
  else if (r.l === previo) r.c = r.c + 1;
  else if (r.l === s.l) r.c = s.c + 1;
  else r.c = 0;
}

// Orden total estricto: fisico, contador y por ultimo identidad
function menor(x, y) {
  if (x.l !== y.l) return x.l < y.l;
  if (x.c !== y.c) return x.c < y.c;
  return x.id < y.id;
}
