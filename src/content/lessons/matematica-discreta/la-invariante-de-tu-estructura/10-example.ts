function insertar(t: Bst, x: number): Bst {
  if (t === null) return { izq: null, clave: x, der: null }
  if (x < t.clave) return { ...t, izq: insertar(t.izq, x) }
  if (x > t.clave) return { ...t, der: insertar(t.der, x) }
  return t
}
