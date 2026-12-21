sealed interface Registro
data class Valida(val linea: String) : Registro
data class Corrupta(val numero: Int, val causa: String) : Registro

fun CoroutineScope.registros(ruta: Path) = produce<Registro> {
    lecturaDe(ruta).forEachIndexed { i, texto ->
        send(runCatching { parsear(texto) }
            .fold({ Valida(it) }, { Corrupta(i, it.message ?: "desconocida") }))
    }
}
