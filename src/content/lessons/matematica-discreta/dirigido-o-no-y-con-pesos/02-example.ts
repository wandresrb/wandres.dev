type Digrafo = Map<string, Set<string>>            // simple, dirigido
type Multi = Map<string, string[]>                 // admite arcos paralelos
const peso = new Map<string, number>()             // w, indexada por clave de arista

const simetrico = (g: Digrafo) =>
  [...g].every(([u, vs]) => [...vs].every(v => g.get(v)?.has(u)))
