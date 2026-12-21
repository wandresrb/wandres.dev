fun procesar(id: String?) {
    val identificador = id ?: return
    val cuenta = repositorio.buscar(identificador)
        ?: throw IllegalStateException("cuenta inexistente: $identificador")
    // a partir de aqui ambos son no nulos, sin anidamiento
}
