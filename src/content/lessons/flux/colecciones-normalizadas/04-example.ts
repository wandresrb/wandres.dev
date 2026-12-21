// Comparador caro construido una vez, no por comparacion.
const colacion = new Intl.Collator('es', { sensitivity: 'base', numeric: true })
const adaptador = createEntityAdapter<Tarea>({
  sortComparer: (a, b) => colacion.compare(a.titulo, b.titulo),
})
