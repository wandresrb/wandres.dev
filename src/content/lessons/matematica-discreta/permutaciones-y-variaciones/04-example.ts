function barajar<T>(a: T[]): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))   // 0..i, nunca 0..n-1
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
