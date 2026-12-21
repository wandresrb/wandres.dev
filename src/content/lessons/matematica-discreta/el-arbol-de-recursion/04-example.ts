const niveles = (a: number, b: number, f: (n: number) => number, n: number) => {
  const filas: [number, number, number][] = []
  for (let i = 0, t = n; t >= 1; i++, t /= b) filas.push([i, a ** i, a ** i * f(t)])
  return filas
}

niveles(2, 2, (n) => n, 8)  // [[0,1,8], [1,2,8], [2,4,8], [3,8,8]]
