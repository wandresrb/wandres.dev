// El builder queda inservible fuera del bloque
class MenuBuilder {
    private var cerrado = false
    fun construir(): Menu {
        check(!cerrado) { "este builder ya produjo su resultado" }
        cerrado = true
        return Menu(entradas.toList())
    }
}
