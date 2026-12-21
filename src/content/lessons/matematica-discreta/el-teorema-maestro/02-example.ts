const clasificar = (a: number, b: number, k: number) => {
  const p = Math.log2(a) / Math.log2(b)
  if (Math.abs(k - p) < 1e-9) return 2
  return k < p ? 1 : 3
}

clasificar(2, 2, 1)  // 2  mergesort
clasificar(7, 2, 2)  // 1  Strassen
clasificar(2, 2, 2)  // 3  combinacion cuadratica
