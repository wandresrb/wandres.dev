// Vigilar objetos propios cuyo fin de vida conoces tu y no el sistema.
class Presentador(private val vista: Vista) {
    fun destruir() {
        AppWatcher.objectWatcher.expectWeaklyReachable(
            this, "El presentador fue destruido explicitamente",
        )
    }
}
