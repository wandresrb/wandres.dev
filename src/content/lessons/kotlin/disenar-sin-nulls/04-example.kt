// El clasico booleano con satelite: dos campos para un solo hecho
class Cuenta(
    val bloqueada: Boolean,
    val motivoBloqueo: String?,   // solo tiene sentido si bloqueada es cierto
)
