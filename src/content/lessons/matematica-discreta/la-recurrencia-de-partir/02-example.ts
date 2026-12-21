let llamadas = 0

const suma = (v: number[], i: number, j: number): number => {
  llamadas++
  if (j - i <= 1) return v[i] ?? 0
  const m = (i + j) >> 1
  return suma(v, i, m) + suma(v, m, j)
}
