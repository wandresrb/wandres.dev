function rehacer<S>(h: Historia<S>): Historia<S> {
  const [siguiente, ...resto] = h.futuro;
  if (siguiente === undefined) return h;
  return { pasado: [...h.pasado, h.presente], presente: siguiente, futuro: resto };
}
