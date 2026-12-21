// MAL: una propagacion por elemento, cien recorridos del grafo
for (const id of ids) {
  const item = await cargar(id)
  añadirAlEstado(item)          // cada await rompe el lote implicito
}

// BIEN: se acumula fuera del estado y se escribe una vez
const items = await Promise.all(ids.map(cargar))
batch(() => { for (const it of items) añadirAlEstado(it) })
