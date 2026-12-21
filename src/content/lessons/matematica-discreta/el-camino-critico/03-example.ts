type Dag = Map<string, string[]> // la clave va antes que cada valor

function masPronto(g: Dag, dur: Map<string, number>, orden: string[]) {
  const pronto = new Map<string, number>(orden.map((u) => [u, 0]))
  for (const u of orden) // al llegar a u, su valor ya es definitivo
    for (const v of g.get(u) ?? [])
      pronto.set(v, Math.max(pronto.get(v)!, pronto.get(u)! + dur.get(u)!))
  return pronto
}
