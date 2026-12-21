class Recurso : AutoCloseable {
    // Sin la anotacion, la firma generada no declara nada y Java se queja
    @Throws(Exception::class)
    override fun close() { liberar() }
}
