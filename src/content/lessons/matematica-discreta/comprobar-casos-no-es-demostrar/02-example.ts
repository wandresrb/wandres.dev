const f = (n: number) => n * n + n + 41
const primo = (m: number) => {
  for (let d = 2; d * d <= m; d++) if (m % d === 0) return false
  return m > 1
}
const fallos = [...Array(41).keys()].filter((n) => !primo(f(n))) // [40]
