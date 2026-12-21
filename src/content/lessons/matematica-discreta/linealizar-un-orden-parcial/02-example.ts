type Deps = Map<string, string[]>

const linealiza = (deps: Deps, desempata: (a: string, b: string) => number) => {
  const quedan = new Set(deps.keys())
  const salida: string[] = []
  while (quedan.size) {
    const libres = [...quedan].filter((t) => !deps.get(t)!.some((d) => quedan.has(d)))
    if (!libres.length) throw new Error('hay un ciclo')
    const t = libres.sort(desempata)[0]
    quedan.delete(t)
    salida.push(t)
  }
  return salida
}
