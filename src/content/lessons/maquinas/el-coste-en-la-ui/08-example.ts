// Selector estable definido fuera del componente: no se recrea en cada render.
const seleccionarPaso = (s: SnapshotDe<typeof maquina>) => s.value
const seleccionarErrores = (s: SnapshotDe<typeof maquina>) => s.context.errores.length

// Dentro del componente solo quedan las lecturas, ya estables y comparables.
const paso = useSelector(actorRef, seleccionarPaso)
const numeroDeErrores = useSelector(actorRef, seleccionarErrores)
