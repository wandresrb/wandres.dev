// Filtrar conserva las referencias internas: shallowEqual salva el caso.
const abiertas = useSelector(
  (s: RootState) => s.tareas.lista.filter((t) => !t.hecha),
  shallowEqual,
)

// Transformar crea objetos nuevos: shallowEqual falla en el primer elemento.
const resumen = useSelector(
  (s: RootState) => s.tareas.lista.map((t) => ({ id: t.id, txt: t.titulo })),
  shallowEqual, // inutil aqui: hace falta memoizar
)
