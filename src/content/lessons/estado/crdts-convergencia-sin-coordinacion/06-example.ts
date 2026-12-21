// Identificadores densos: entre dos posiciones siempre cabe otra.
// Se comparan lexicograficamente y se desempata por identificador de sitio.
type Pos = { digitos: number[]; sitio: string }

function entre(a: Pos, b: Pos, sitio: string): Pos {
  const d: number[] = []
  for (let i = 0; ; i++) {
    const x = a.digitos[i] ?? 0
    const y = b.digitos[i] ?? 256
    if (y - x > 1) { d.push(x + 1 + Math.floor(Math.random() * (y - x - 1))); break }
    d.push(x)             // no cabe en este nivel: se anade profundidad
  }
  return { digitos: d, sitio }
}
