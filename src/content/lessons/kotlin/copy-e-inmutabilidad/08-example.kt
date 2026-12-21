data class Direccion(val ciudad: String, val cp: String)
data class Perfil(val nombre: String, val direccion: Direccion)
data class Cuenta(val id: Long, val perfil: Perfil)

val cambiada = cuenta.copy(
    perfil = cuenta.perfil.copy(
        direccion = cuenta.perfil.direccion.copy(ciudad = "Bilbao")
    )
)
