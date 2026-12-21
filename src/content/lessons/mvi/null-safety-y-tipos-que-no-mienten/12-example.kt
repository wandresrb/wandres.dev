@JvmInline value class TareaId(val valor: String)
@JvmInline value class UsuarioId(val valor: String)

fun borrar(id: TareaId) { /* ... */ }
// borrar(usuarioId) no compila: son tipos distintos aunque ambos envuelvan String
