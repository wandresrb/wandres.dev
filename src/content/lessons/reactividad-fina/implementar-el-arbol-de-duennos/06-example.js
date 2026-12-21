function proveer(clave, valor, fn) {
  if (!Duenno) throw new Error('proveer necesita un duenno');
  Duenno.contexto = { ...(Duenno.contexto ?? {}), [clave]: valor };
  return fn();
}

function consumir(clave, porDefecto) {
  let d = Duenno;
  while (d) {
    if (d.contexto && clave in d.contexto) return d.contexto[clave];
    d = d.padre;
  }
  return porDefecto;
}
