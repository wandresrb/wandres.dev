// La prueba del doble: el cociente entre tiempos consecutivos delata el orden.
const cronometrar = (f: () => void) => {
  const t = performance.now()
  f()
  return performance.now() - t
}

const trabajo = (n: number) => Array.from({ length: n }, (_, i) => i).reduce((a, b) => a + b)

const tiempos = [1e5, 2e5, 4e5, 8e5].map((n) => cronometrar(() => trabajo(n)))
const cocientes = tiempos.slice(1).map((t, i) => t / tiempos[i])
// cerca de 2, lineal; cerca de 4, cuadratico; cerca de 2,2, n log n
