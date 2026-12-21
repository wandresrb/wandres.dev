type Rel = Map<string, Set<string>>
const componer = (r: Rel, s: Rel): Rel => {
  const out: Rel = new Map()
  for (const [a, bs] of r) {
    const cs = new Set<string>()
    for (const b of bs) for (const c of s.get(b) ?? []) cs.add(c)
    if (cs.size) out.set(a, cs)
  }
  return out
}
