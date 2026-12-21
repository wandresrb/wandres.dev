const n = 6
const E: [number, number][] = [[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[4,5]]
const ady: number[][] = Array.from({ length: n }, () => [])
for (const [u, v] of E) { ady[u].push(v); ady[v].push(u) }
ady.forEach(fila => fila.sort((a, b) => a - b))
// [[1,2],[0,2,3],[0,1,4],[1,4],[2,3,5],[4]]
