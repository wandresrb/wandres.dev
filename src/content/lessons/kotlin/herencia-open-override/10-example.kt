interface Almacen {
    fun guardar(clave: String, valor: String)
    fun leer(clave: String): String?
}

class AlmacenMemoria : Almacen {
    private val mapa = mutableMapOf<String, String>()
    override fun guardar(clave: String, valor: String) { mapa[clave] = valor }
    override fun leer(clave: String) = mapa[clave]
}

class AlmacenContado(private val base: Almacen) : Almacen by base {
    var escrituras = 0
        private set

    override fun guardar(clave: String, valor: String) {
        escrituras++
        base.guardar(clave, valor)      // llamada explicita, sin contrato oculto
    }
}
