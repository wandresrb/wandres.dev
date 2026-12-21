const memo = (n: number, m = new Map<number, number>()): number => {
  if (n < 2) return n
  if (m.has(n)) return m.get(n)!
  const v = memo(n - 1, m) + memo(n - 2, m)
  m.set(n, v)
  return v
}
