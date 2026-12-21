// Estable: todo val, todos los tipos estables.
data class Usuario(val id: Long, val nombre: String, val activo: Boolean)

// Inestable: un var corriente puede mutar sin notificar a la composicion.
data class Sesion(var token: String, val expira: Long)

// Estable pese a mutar: MutableState notifica cada cambio.
class Contador { val valor = mutableStateOf(0) }
