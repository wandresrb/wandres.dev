// commonMain
interface AlmacenDeClaves {
    suspend fun guardar(clave: String, valor: String)
    suspend fun leer(clave: String): String?
}

class ServicioDeSesion(private val almacen: AlmacenDeClaves) {
    suspend fun iniciar(token: String) = almacen.guardar("token", token)
}
