// Codigo de Prufer con etiquetas 0..n-1. `vecinos` se consume.
function prufer(n: number, vecinos: Set<number>[]): number[] {
  const grado = vecinos.map((s) => s.size)
  const salida: number[] = []
  for (let paso = 0; paso < n - 2; paso++) {
    const hoja = grado.findIndex((g) => g === 1)
    const [p] = vecinos[hoja]
    salida.push(p)
    vecinos[p].delete(hoja)
    grado[hoja] = 0
    grado[p]--
  }
  return salida
}
