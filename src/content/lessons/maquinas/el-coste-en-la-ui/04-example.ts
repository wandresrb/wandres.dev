// Espejismo: crea un array nuevo cada snapshot, la comparacion por identidad falla siempre.
const visibles = useSelector(actorRef, (s) => s.context.filas.filter((f) => f.visible))

// Correcto por contenido: comparador explicito sobre las identidades que importan.
const mismasIds = (a: Fila[], b: Fila[]) =>
  a.length === b.length && a.every((f, i) => f.id === b[i].id)
const visibles2 = useSelector(actorRef, (s) => s.context.filas.filter((f) => f.visible), mismasIds)

// Correcto por proyeccion: selecciona un escalar comparable y deriva fuera.
const version = useSelector(actorRef, (s) => s.context.versionFilas)
const visibles3 = useMemo(() => derivar(actorRef.getSnapshot()), [version])
