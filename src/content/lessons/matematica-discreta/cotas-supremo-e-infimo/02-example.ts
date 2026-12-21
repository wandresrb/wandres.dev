function sup<T>(P: T[], leq: (x: T, y: T) => boolean, a: T, b: T): T | undefined {
  const cotas = P.filter(u => leq(a, u) && leq(b, u))
  return cotas.find(u => cotas.every(v => leq(u, v)))
}
