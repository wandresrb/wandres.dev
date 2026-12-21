fun main() {
    // Funcion ordinaria: crea la continuacion raiz y abre la region suspendida
    ejecutarBloqueando {
        val u = cargarUsuario("42")   // aqui ya hay algo que pasar
        println(u)
    }
}
