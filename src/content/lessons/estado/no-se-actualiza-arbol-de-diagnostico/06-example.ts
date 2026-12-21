// Lectura fuera del contexto de rastreo: se lee una vez y nunca se resuscribe.
const total = contador() // no hay observador activo que registrar
createEffect(() => console.log(total)) // imprime siempre el mismo numero

// Correccion: la lectura ocurre dentro del efecto, y ahi si se registra.
createEffect(() => console.log(contador()))

// La misma trampa al desestructurar un store reactivo en el montaje.
const { usuario } = estado // se extrae el valor, se pierde la reactividad
