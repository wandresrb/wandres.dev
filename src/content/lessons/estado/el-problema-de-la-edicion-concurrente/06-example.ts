type Vector = Record<string, number>   // sitio -> operaciones vistas

// a precede a b si todo lo que a vio, b tambien, y b vio algo mas
function precede(a: Vector, b: Vector): boolean {
  let algunoMenor = false
  for (const s of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[s] ?? 0, y = b[s] ?? 0
    if (x > y) return false
    if (x < y) algunoMenor = true
  }
  return algunoMenor
}

const concurrentes = (a: Vector, b: Vector) => !precede(a, b) && !precede(b, a)
