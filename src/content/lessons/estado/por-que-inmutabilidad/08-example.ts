type Historia<S> = { pasado: S[]; presente: S; futuro: S[] };

function aplicar<S>(h: Historia<S>, siguiente: S): Historia<S> {
  return { pasado: [...h.pasado, h.presente], presente: siguiente, futuro: [] };
}

function deshacer<S>(h: Historia<S>): Historia<S> {
  const previo = h.pasado.at(-1);
  if (previo === undefined) return h;
  return {
    pasado: h.pasado.slice(0, -1),
    presente: previo,
    futuro: [h.presente, ...h.futuro],
  };
}
