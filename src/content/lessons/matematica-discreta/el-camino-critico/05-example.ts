function masTarde(g: Dag, dur: Map<string, number>, orden: string[], fin: number) {
  const tarde = new Map<string, number>(orden.map((u) => [u, fin - dur.get(u)!]))
  for (const u of [...orden].reverse())
    for (const v of g.get(u) ?? [])
      tarde.set(u, Math.min(tarde.get(u)!, tarde.get(v)! - dur.get(u)!))
  return tarde
}
