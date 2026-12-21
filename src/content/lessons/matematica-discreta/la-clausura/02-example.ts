const clausuraTransitiva = (R: Set<string>) => {
  const S = new Set(R)
  for (let cambio = true; cambio; ) {
    cambio = false
    for (const ab of [...S]) for (const cd of [...S]) {
      const [a, b] = ab.split(','), [c, d] = cd.split(',')
      if (b === c && !S.has(`${a},${d}`)) { S.add(`${a},${d}`); cambio = true }
    }
  }
  return S
}
