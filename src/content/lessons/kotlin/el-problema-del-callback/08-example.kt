fun cargarTodos(ids: List<String>, alTerminar: (List<Usuario>) -> Unit) {
    val acumulado = mutableListOf<Usuario>()
    fun paso(i: Int) {
        if (i == ids.size) return alTerminar(acumulado)
        cargarUsuario(ids[i]) { u ->
            acumulado += u
            paso(i + 1)          // el bucle se ha vuelto una recursion
        }
    }
    paso(0)
}
