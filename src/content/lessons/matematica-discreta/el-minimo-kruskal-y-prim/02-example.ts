type Conjuntos = { raiz(v: number): number; unir(a: number, b: number): void }

function kruskal(aristas: [number, number, number][], uf: Conjuntos) {
  const arbol: [number, number, number][] = []
  for (const arista of [...aristas].sort((x, y) => x[2] - y[2])) {
    const [u, v] = arista
    if (uf.raiz(u) === uf.raiz(v)) continue
    uf.unir(u, v)
    arbol.push(arista)
  }
  return arbol
}
