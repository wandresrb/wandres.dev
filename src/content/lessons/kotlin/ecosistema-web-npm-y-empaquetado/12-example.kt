// commonMain: la logica no sabe donde vive
interface AlmacenDePreferencias {
    fun leer(clave: String): String?
    fun escribir(clave: String, valor: String)
}

// El navegador lo resuelve con almacenamiento local;
// Node lo resuelve con un fichero. La logica no cambia.
class Ajustes(private val almacen: AlmacenDePreferencias) {
    var idioma: String
        get() = almacen.leer("idioma") ?: "es"
        set(v) = almacen.escribir("idioma", v)
}
