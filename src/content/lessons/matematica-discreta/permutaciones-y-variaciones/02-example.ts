function aplicar<T>(a: T[], p: number[]): T[] {
  return p.map(i => a[i])            // recoger: salida[i] = a[p[i]]
}

function inversa(p: number[]): number[] {
  const q = new Array<number>(p.length)
  p.forEach((v, i) => { q[v] = i })
  return q
}
