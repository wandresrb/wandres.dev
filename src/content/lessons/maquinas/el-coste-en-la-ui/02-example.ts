// Doscientos suscriptores con selector: 200 ejecuciones baratas por transicion,
// y solo los pocos cuyo valor cambio programan render.
const etiqueta = useSelector(actorRef, (s) => s.context.filas[id].etiqueta)

// Doscientos suscriptores al snapshot entero: 200 renders por transicion,
// independientemente de si el dato que pintan cambio o no.
const [snapshot] = useMachine(maquina)
