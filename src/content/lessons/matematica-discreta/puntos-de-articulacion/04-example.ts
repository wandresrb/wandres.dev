function tiempos(ady: number[][], raiz: number) {
  const disc = Array<number>(ady.length).fill(-1), bajo = [...disc]
  let t = 0
  const visita = (u: number, padre: number) => {
    disc[u] = bajo[u] = t++
    for (const v of ady[u])
      if (disc[v] === -1) { visita(v, u); bajo[u] = Math.min(bajo[u], bajo[v]) }
      else if (v !== padre) bajo[u] = Math.min(bajo[u], disc[v])
  }
  visita(raiz, -1)
  return { disc, bajo }
}
