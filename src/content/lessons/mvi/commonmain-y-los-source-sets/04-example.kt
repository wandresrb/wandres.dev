// commonMain
expect class Almacen {
    fun guardar(clave: String, valor: String)
    fun leer(clave: String): String?
}

expect fun identificadorDeDispositivo(): String
