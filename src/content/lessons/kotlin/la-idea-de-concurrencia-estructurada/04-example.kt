// Con estructura: la funcion no retorna hasta que todo lo suyo ha terminado
suspend fun procesar(datos: List<Dato>) = coroutineScope {
    launch { subir(datos) }
    launch { indexar(datos) }
}
