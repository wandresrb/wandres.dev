// Falla: objeto anidado reconstruido en cada transicion.
const valor = useSelector(actorRef, (s) => s.value)

// Correcto: la pregunta real, reducida a un booleano.
const estaEnviando = useSelector(actorRef, (s) => s.matches({ formulario: 'enviando' }))
