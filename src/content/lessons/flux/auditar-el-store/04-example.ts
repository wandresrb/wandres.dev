const arbol = store.getState() as Record<string, unknown>

for (const [slice, contenido] of Object.entries(arbol)) {
  const hojas = Object.keys(contenido as object)
  const bytes = JSON.stringify(contenido).length
  console.log(slice, hojas.length, bytes)
}
