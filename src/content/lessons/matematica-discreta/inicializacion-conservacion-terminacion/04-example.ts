function insercion(a: number[]): number[] {
  for (let i = 1; i < a.length; i++) {
    const clave = a[i]
    let j = i - 1
    while (j >= 0 && a[j] > clave) {
      a[j + 1] = a[j]
      j--
    }
    a[j + 1] = clave
  }
  return a
}
