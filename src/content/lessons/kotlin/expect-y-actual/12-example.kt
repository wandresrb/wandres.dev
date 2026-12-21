// Síntoma de abuso: una clase esperada que en realidad quería ser una interfaz
expect class AlmacenDeSesion {
    fun guardar(token: String)
    fun leer(): String?
    fun borrar()
    fun observarCambios(): Flow<String?>
}
