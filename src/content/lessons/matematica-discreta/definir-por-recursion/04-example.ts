const mal = (n: number) => {
  const a = [0, 1]
  for (let i = 1; i <= n; i++) a[i] = a[i - 1] + a[i - 2]
  return a
}

mal(5) // [0, NaN, NaN, NaN, NaN, NaN]
