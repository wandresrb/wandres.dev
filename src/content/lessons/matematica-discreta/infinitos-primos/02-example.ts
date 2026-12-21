const menorDivisor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d
  return n
}

menorDivisor(2 * 3 * 5 * 7 * 11 * 13 + 1)   // 59
