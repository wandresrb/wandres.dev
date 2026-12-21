const alAzar = (n: number) =>
  new Set([...Array(n).keys()].filter(() => Math.random() < 0.5))

for (let i = 0; i < 1000; i++) {
  const [a, b, c] = [alAzar(8), alAzar(8), alAzar(8)]
  const izq = a.intersection(b.union(c))
  const der = a.intersection(b).union(a.intersection(c))
  console.assert(izq.symmetricDifference(der).size === 0, 'falla', a, b, c)
}
