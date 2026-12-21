class Direccion(val ciudad: String)
class Usuario(val direccion: Direccion?)

val u: Usuario? = obtener()
val ciudad = u?.direccion?.ciudad     // tipo: String?, aunque ciudad sea String
