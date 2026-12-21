object AjustesSerializer : Serializer<AjustesUsuario> {

    override val defaultValue: AjustesUsuario = AjustesUsuario.newBuilder()
        .setTema("sistema")          // el defecto del dominio, no el del tipo
        .setTamanoFuente(16)
        .setNotificaciones(true)
        .build()

    override suspend fun readFrom(input: InputStream): AjustesUsuario =
        try {
            AjustesUsuario.parseFrom(input)
        } catch (e: InvalidProtocolBufferException) {
            throw CorruptionException("Ajustes ilegibles", e)
        }

    override suspend fun writeTo(t: AjustesUsuario, output: OutputStream) =
        t.writeTo(output)
}
