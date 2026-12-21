function invertir(ady: number[][]): number[][] {
  const inv: number[][] = ady.map(() => [])
  for (let u = 0; u < ady.length; u++)
    for (const v of ady[u]) inv[v].push(u)
  return inv
}
