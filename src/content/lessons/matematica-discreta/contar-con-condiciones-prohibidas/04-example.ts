const phi = (n: number) => {
  let resultado = n
  for (let p = 2; p * p <= n; p++) {
    if (n % p !== 0) continue
    while (n % p === 0) n /= p
    resultado -= resultado / p
  }
  return n > 1 ? resultado - resultado / n : resultado
}
