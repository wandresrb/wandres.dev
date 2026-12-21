// resto: lo que Kahn dejo sin colocar. pred: predecesores de cada vertice.
function cicloDelResto(pred: Map<string, string[]>, resto: Set<string>): string[] {
  const visto = new Map<string, number>()
  const camino: string[] = []
  let u = [...resto][0]
  while (!visto.has(u)) {
    visto.set(u, camino.length)
    camino.push(u)
    u = pred.get(u)!.find((p) => resto.has(p))! // en el resto siempre queda uno
  }
  return [u, ...camino.slice(visto.get(u)!).reverse()]
}
