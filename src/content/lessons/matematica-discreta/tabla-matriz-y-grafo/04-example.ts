const pares: [number, number][] = [[1,2],[1,3],[1,4],[1,6],[2,4],[2,6],[3,6]]
const orden = [1, 2, 3, 4, 6]
const idx = new Map(orden.map((v, i) => [v, i]))
const M = orden.map(() => orden.map(() => 0))
for (const [a, b] of pares) M[idx.get(a)!][idx.get(b)!] = 1
