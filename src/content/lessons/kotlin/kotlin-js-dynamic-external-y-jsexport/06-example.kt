data class Perfil(val nombre: String, val edad: Int)

fun adaptar(bruto: dynamic): Perfil = Perfil(
    nombre = bruto.nombre as String,
    edad = (bruto.edad as Number).toInt(),
)
