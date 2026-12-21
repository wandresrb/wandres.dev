// Elementos copiados al insertar n veces duplicando la capacidad.
const copias = (n: number) => {
  let capacidad = 1
  let total = 0
  for (let i = 1; i <= n; i++) if (i > capacidad) { total += capacidad; capacidad *= 2 }
  return total
}

copias(1000)     // 1023
copias(1000000)  // 1048575
