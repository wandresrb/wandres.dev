// commonMain: crecer sin romper a quien ya implementaba
interface AlmacenDeClaves {
    suspend fun guardar(clave: String, valor: String)
    suspend fun leer(clave: String): String?
    suspend fun borrar(clave: String) { guardar(clave, "") }   // añadido después
}
