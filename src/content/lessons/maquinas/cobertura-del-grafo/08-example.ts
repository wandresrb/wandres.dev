const todas = new Set<string>()
for (const nodo of Object.values(mapa)) {
  for (const clave of Object.keys(nodo.transitions)) {
    todas.add(`${JSON.stringify(nodo.state.value)} @ ${clave}`)
  }
}

const ejercitadas = new Set<string>()
for (const camino of simples) {
  for (const paso of camino.steps) {
    ejercitadas.add(`${JSON.stringify(paso.state.value)} @ ${paso.event.type}`)
  }
}

const cobertura = ejercitadas.size / todas.size
expect(cobertura).toBe(1)
