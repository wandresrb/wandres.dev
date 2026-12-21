function ordenMenorUltimo(g: Grafo) {
  const grado = new Map([...g].map(([v, vs]) => [v, vs.length] as const))
  const pila: string[] = []
  while (grado.size) {
    const [v] = [...grado].reduce((a, b) => (a[1] <= b[1] ? a : b))
    grado.delete(v)
    for (const w of g.get(v) ?? []) if (grado.has(w)) grado.set(w, grado.get(w)! - 1)
    pila.push(v)
  }
  return pila.reverse()
}
