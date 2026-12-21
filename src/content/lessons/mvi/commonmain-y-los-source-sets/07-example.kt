// commonMain
interface Reloj { fun ahora(): Long }
interface Almacen {
    suspend fun guardar(clave: String, valor: String)
    suspend fun leer(clave: String): String?
}

class SesionContainer(
    private val almacen: Almacen,
    private val reloj: Reloj,
)
