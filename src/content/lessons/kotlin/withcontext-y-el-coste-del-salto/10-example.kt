// Orquestacion pura: ningun cambio de contexto, cada dependencia se coloca sola
suspend fun publicar(id: Long): Resultado {
    val perfil = repositorio.leer(id)          // ella salta al pool de espera
    val resumen = analizador.resumir(perfil)   // ella salta al pool de computo
    return publicador.enviar(resumen)          // y ella tambien se coloca sola
}
