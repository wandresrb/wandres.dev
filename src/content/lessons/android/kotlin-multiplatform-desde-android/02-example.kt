// commonMain: compila para todos los destinos, no existe Context ni UIApplication
class PoliticaDeReintento(private val maximo: Int, private val base: Duration) {
    fun esperaAntesDelIntento(n: Int): Duration =
        if (n >= maximo) Duration.ZERO else base * (1 shl n)
    fun debeReintentar(n: Int, error: ErrorDeRed): Boolean =
        n < maximo && error.esTransitorio
}
