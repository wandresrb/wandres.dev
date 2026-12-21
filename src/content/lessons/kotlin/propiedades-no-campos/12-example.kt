// Version 1 de la libreria: propiedad con campo
class Config(val ruta: String)

// Version 2: se vuelve calculada. El bytecode del llamante NO cambia
class Config(private val base: String) {
    val ruta: String get() = base.removeSuffix("/")
}
