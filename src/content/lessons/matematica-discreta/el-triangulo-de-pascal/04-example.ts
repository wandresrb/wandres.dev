function fila(n: number): number[] {
  const f = [1]
  for (let i = 1; i <= n; i++) {
    f.push(1)
    for (let k = i - 1; k > 0; k--) f[k] += f[k - 1]
  }
  return f
}

fila(6) // [1, 6, 15, 20, 15, 6, 1]
