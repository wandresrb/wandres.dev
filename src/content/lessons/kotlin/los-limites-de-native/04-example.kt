// El patron de sustitucion: lo que la JVM deduciria en ejecucion se declara.
interface Codec<T> { fun leer(json: String): T }

object Registro {
    private val codecs = mapOf<KClass<*>, Codec<*>>(
        Perfil::class to object : Codec<Perfil> {
            override fun leer(json: String) = Json.decodeFromString<Perfil>(json)
        },
    )

    inline fun <reified T : Any> codec(): Codec<T> =
        @Suppress("UNCHECKED_CAST") (codecs[T::class] as Codec<T>)
}
