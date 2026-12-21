import kotlin.properties.Delegates

class Ventana {
    var ancho: Int by Delegates.notNull()   // lateinit no vale para Int en la JVM
}
