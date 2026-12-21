const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1))

const ordenaciones = (palabra: string) => {
  const b = new Map<string, number>()
  for (const c of palabra) b.set(c, (b.get(c) ?? 0) + 1)
  return [...b.values()].reduce((r, k) => r / fact(k), fact(palabra.length))
}

ordenaciones('PATATA')   // 60
