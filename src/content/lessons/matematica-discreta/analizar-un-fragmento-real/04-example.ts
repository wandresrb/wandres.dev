// Parece n log n. Es lineal.
const recorrerPorMitades = (n: number) => {
  let total = 0
  for (let m = n; m >= 1; m = Math.floor(m / 2)) for (let i = 0; i < m; i++) total++
  return total
}
