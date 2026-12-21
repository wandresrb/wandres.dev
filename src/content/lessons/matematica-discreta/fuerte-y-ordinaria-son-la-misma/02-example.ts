// Q(i) es la invariante del array: "toda casilla a la izquierda de i ya es correcta".
function minMonedas(n: number, valores: number[]): number[] {
  const min = [0, ...Array<number>(n).fill(Infinity)]
  for (let i = 1; i <= n; i++) {
    for (const v of valores) {
      if (v > 0 && v <= i) min[i] = Math.min(min[i], min[i - v] + 1)
    }
  }
  return min
}
