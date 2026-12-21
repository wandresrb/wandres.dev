function aristasDelArbol(padre: Map<string, string | null>) {
  return [...padre].filter(([, p]) => p != null).map(([v, p]) => [p!, v])
}

function profundidad(padre: Map<string, string | null>, v: string) {
  let k = 0
  for (let x = padre.get(v); x != null; x = padre.get(x)!) k++
  return k
}
