// jvmMain: cuando el alias no encaja, un envoltorio explícito
actual class Instante(private val delegado: java.time.Instant) : Comparable<Instante> {
    actual val epochMillis: Long get() = delegado.toEpochMilli()
    override fun compareTo(other: Instante) = delegado.compareTo(other.delegado)
}
