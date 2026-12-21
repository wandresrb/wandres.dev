interface Persistente {
    fun guardar() { println("persistiendo") }
    fun cerrar()
}

interface Cacheable {
    fun guardar() { println("cacheando") }
    fun cerrar() { println("cache limpiada") }
}

class Documento : Persistente, Cacheable {
    override fun guardar() {
        super<Persistente>.guardar()
        super<Cacheable>.guardar()
    }
    override fun cerrar() = super<Cacheable>.cerrar()
}
