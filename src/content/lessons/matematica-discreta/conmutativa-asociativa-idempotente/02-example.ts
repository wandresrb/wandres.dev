function fallo<T>(join: (a: T, b: T) => T, eq: (a: T, b: T) => boolean, m: T[]) {
  for (const a of m) {
    if (!eq(join(a, a), a)) return 'idempotencia'
    for (const b of m) {
      if (!eq(join(a, b), join(b, a))) return 'conmutatividad'
      for (const c of m) {
        if (!eq(join(join(a, b), c), join(a, join(b, c)))) return 'asociatividad'
      }
    }
  }
  return null
}
