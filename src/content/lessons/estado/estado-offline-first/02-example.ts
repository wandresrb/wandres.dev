type Mutacion = {
  id: string           // id local unico para deduplicar
  tipo: 'crear' | 'editar' | 'borrar'
  recurso: string
  carga: unknown
  intentos: number
}

async function ejecutar(m: Mutacion) {
  store.aplicarOptimista(m)          // el usuario ve el efecto YA
  await encolar(m)                   // durable en IndexedDB, sobrevive al cierre
  if (navigator.onLine) drenarCola() // intenta sincronizar si hay red
}
