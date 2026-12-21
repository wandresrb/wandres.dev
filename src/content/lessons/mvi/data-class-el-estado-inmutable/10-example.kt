data class Perfil(val nombre: String, val direccion: Direccion)
data class Direccion(val calle: String, val ciudad: String)

val nuevo = perfil.copy(
    direccion = perfil.direccion.copy(ciudad = "Granada")
)
