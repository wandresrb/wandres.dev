// identidad: coste constante, compara punteros
Object.is(a, b)

// superficial: coste lineal en las claves de UN nivel
function superficial(a: any, b: any): boolean {
  if (Object.is(a, b)) return true
  const ka = Object.keys(a), kb = Object.keys(b)
  if (ka.length !== kb.length) return false
  return ka.every(k => Object.is(a[k], b[k]))
}

// profunda: coste lineal en TODOS los nodos de la estructura
function profunda(a: any, b: any): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false
  const ka = Object.keys(a), kb = Object.keys(b)
  if (ka.length !== kb.length) return false
  return ka.every(k => profunda(a[k], b[k]))
}
