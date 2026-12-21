// alcanzables es el recorrido del nivel 30: BFS o DFS, da igual cuál.
function componentes(ady: number[][]): number[] {
  const comp = Array<number>(ady.length).fill(-1)
  let c = 0
  for (let s = 0; s < ady.length; s++) {
    if (comp[s] !== -1) continue
    for (const v of alcanzables(ady, s)) comp[v] = c
    c++
  }
  return comp
}
