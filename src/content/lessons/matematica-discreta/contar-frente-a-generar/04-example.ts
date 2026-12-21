// La permutación número i en orden lexicográfico, sin generar las anteriores.
function permutacionNumero<T>(items: T[], i: number): T[] {
  const libres = [...items]
  const salida: T[] = []
  let bloque = libres.reduce((f, _, j) => f * (j + 1), 1)   // n!
  while (libres.length) {
    bloque /= libres.length                                  // ahora (k-1)!
    salida.push(...libres.splice(Math.floor(i / bloque), 1))
    i %= bloque
  }
  return salida
}

permutacionNumero(['a', 'b', 'c', 'd'], 3)   // ['a', 'c', 'd', 'b']
