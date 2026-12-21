class Pantalla {
    private val datosPesados = ByteArray(20 * 1024 * 1024)

    // inner: cada tarea encolada retiene la Pantalla completa
    inner class TareaFragil : Runnable {
        override fun run() { /* ... */ }
    }

    // anidada: no retiene nada; recibe solo lo que necesita
    class TareaSegura(private val idPantalla: String) : Runnable {
        override fun run() { /* ... */ }
    }
}
