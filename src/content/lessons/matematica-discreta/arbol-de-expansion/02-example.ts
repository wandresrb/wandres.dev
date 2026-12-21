// El ciclo fundamental de una arista fuera del arbol: subir por los padres
// hasta el ancestro comun. `padre` es el mapa que dejo el recorrido.
function cicloFundamental(padre: Map<string, string | null>, u: string, v: string) {
  const arriba = (x: string) => {
    const c: string[] = []
    for (let y: string | null = x; y != null; y = padre.get(y)!) c.push(y)
    return c
  }
  const [a, b] = [arriba(u), arriba(v)]
  const comun = a.find((x) => b.includes(x))!
  return [...a.slice(0, a.indexOf(comun) + 1), ...b.slice(0, b.indexOf(comun)).reverse()]
}
