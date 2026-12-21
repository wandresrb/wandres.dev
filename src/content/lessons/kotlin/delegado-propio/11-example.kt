fun <T : Any> ajuste(
    porDefecto: T,
    codec: Codec<T>,
    almacen: Almacen,
    claveExplicita: String? = null,
) = PropertyDelegateProvider<Any?, Ajuste<T>> { _, propiedad ->
    val clave = claveExplicita ?: propiedad.name.aSnakeCase()
    require(clave.isNotBlank()) { "clave vacia para ${propiedad.name}" }
    almacen.registrar(clave)
    Ajuste(clave, porDefecto, codec, almacen)
}

class Preferencias(almacen: Almacen) {
    var temaOscuro: Boolean by ajuste(false, Codec.Booleano, almacen)
    var tamanoFuente: Int by ajuste(14, Codec.Entero, almacen)
    var idioma: String by ajuste("es", Codec.Texto, almacen, claveExplicita = "locale")
}
