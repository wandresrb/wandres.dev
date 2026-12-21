const A = ['leer', 'escribir', 'ejecutar'] as const

for (let m = 0; m < 1 << A.length; m++) {
  const S = A.filter((_, i) => (m >> i) & 1)
  // m = 5 -> ['leer', 'ejecutar']
}
