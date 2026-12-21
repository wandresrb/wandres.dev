class Cliente(private val ruta: String) {
    val credenciales: Token by lazy { leerToken(ruta) }   // si falla, se reintenta
}
