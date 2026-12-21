const eventos = ["FETCH", "RESOLVE", "REJECT", "RETRY"] as const
for (const estado of Object.keys(tabla)) {
  for (const evento of eventos) {
    if (delta(estado, evento) === undefined) {
      console.log(`hueco: ${estado} + ${evento}`)   // casilla vacia sin decidir
    }
  }
}
