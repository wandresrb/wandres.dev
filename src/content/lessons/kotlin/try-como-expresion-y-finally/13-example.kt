// Resultado esperado: el tipo lo dice y el compilador lo comprueba
fun buscarUsuario(id: Long): Usuario? = repositorio.encontrar(id)

// Fallo excepcional: la invariante del programa esta rota
fun conectar(url: String): Conexion =
    pool.abrir(url) ?: throw IllegalStateException("pool sin inicializar")
