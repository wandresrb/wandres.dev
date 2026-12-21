const iterativa = (n: number, paso: (prev: number, k: number) => number, a0: number) => {
  let a = a0
  for (let k = 1; k <= n; k++) a = paso(a, k)
  return a
}

const casos: [string, (p: number, k: number) => number, number, (n: number) => number][] = [
  ['2a+n', (p, k) => 2 * p + k, 0, (n) => 2 ** (n + 1) - n - 2],
  ['2a+2^k', (p, k) => 2 * p + 2 ** k, 0, (n) => n * 2 ** n],
  ['a+n', (p, k) => p + k, 0, (n) => (n * (n + 1)) / 2],
]

const malos = casos.filter(([, paso, a0, f]) =>
  Array.from({ length: 26 }, (_, n) => n).some((n) => iterativa(n, paso, a0) !== f(n)),
)
// []  ->  las tres fórmulas coinciden con su recurrencia hasta n = 25
