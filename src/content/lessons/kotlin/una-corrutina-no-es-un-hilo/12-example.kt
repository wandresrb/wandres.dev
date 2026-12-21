suspend fun mejor(datos: List<Fila>): Int {
    val resumen = datos.sumOf { it.peso }   // lo grande muere aqui
    return enviar(resumen)                  // solo cruza la espera un entero
}
