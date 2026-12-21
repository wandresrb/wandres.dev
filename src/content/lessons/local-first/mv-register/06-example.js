function crearMV() {
  return { entradas: [] };
}

function asignarMV(reg, replica, valor) {
  const base = reg.entradas.reduce((acc, e) => unionVV(acc, e.vv), {});
  const vv = { ...base, [replica]: (base[replica] ?? 0) + 1 };
  return { entradas: [{ valor, vv }] }; // colapsa toda la anticadena vista
}

function fusionarMV(a, b) {
  const todas = [...a.entradas, ...b.entradas];
  const vivas = todas.filter((e) => !todas.some((o) => dominaEstricto(o.vv, e.vv)));
  const unicas = new Map();
  for (const e of vivas) unicas.set(JSON.stringify(e.vv), e);
  return { entradas: [...unicas.values()] };
}
