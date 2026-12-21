type Listas = Record<string, string[]>

function galeShapley(proponen: Listas, reciben: Listas): Map<string, string> {
  const rango = new Map(
    Object.entries(reciben).map(([d, l]) => [d, new Map(l.map((p, i) => [p, i]))]),
  )
  const prefiere = (d: string, a: string, b: string) =>
    rango.get(d)!.get(a)! < rango.get(d)!.get(b)!
  const pareja = new Map<string, string>() // de quien recibe a quien propone
  const siguiente = new Map(Object.keys(proponen).map((p) => [p, 0]))
  const libres = Object.keys(proponen)
  while (libres.length > 0) {
    const p = libres.pop()!
    const d = proponen[p][siguiente.get(p)!]
    siguiente.set(p, siguiente.get(p)! + 1)
    const actual = pareja.get(d)
    if (actual !== undefined && !prefiere(d, p, actual)) libres.push(p)
    else {
      pareja.set(d, p)
      if (actual !== undefined) libres.push(actual)
    }
  }
  return pareja
}
