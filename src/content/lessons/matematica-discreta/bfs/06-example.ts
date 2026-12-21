function camino(padre: Map<string, string | null>, v: string) {
  const ruta = [v]
  for (let x = padre.get(v); x != null; x = padre.get(x)!) ruta.push(x)
  return ruta.reverse()
}
