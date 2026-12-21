// El acoplamiento que no se ve: esto es correcto o incorrecto
// según cómo esté implementado internamente el supertipo.
open class ColeccionInstrumentada<T> : ArrayList<T>() {
    var insertados = 0
        private set

    override fun add(element: T): Boolean {
        insertados++
        return super.add(element)
    }
}
