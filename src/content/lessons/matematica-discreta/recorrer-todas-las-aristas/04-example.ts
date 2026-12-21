const clave = (u: string, v: string) => [u, v].sort().join('|')

const esEuleriano = (ruta: string[], aristas: string[]) => {
  const pasos = ruta.slice(1).map((v, i) => clave(ruta[i], v))
  const quedan = new Set(aristas)
  return pasos.every(a => quedan.delete(a)) && quedan.size === 0
}
