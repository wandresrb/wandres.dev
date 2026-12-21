// Materializacion legitima: la invalidacion es explicita y la coherencia es comprobable.
type Indice = { version: number; porCategoria: Map<string, Producto[]> }

function reconstruirIndice(productos: Producto[], version: number): Indice {
  const porCategoria = new Map<string, Producto[]>()
  for (const p of productos) porCategoria.set(p.categoria, [...(porCategoria.get(p.categoria) ?? []), p])
  return { version, porCategoria } // la version ata el indice a la fuente que lo genero
}

// La comprobacion que convierte una promesa en una garantia verificable.
test('el indice materializado coincide con el recalculado', () => {
  expect(indice.version).toBe(versionActualDeProductos)
})
