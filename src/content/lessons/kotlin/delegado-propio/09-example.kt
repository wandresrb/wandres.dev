import kotlin.properties.PropertyDelegateProvider
import kotlin.properties.ReadWriteProperty
import kotlin.reflect.KProperty

interface Almacen {
    fun leer(clave: String): String?
    fun escribir(clave: String, valor: String)
    fun registrar(clave: String)
}

interface Codec<T : Any> {
    fun decodificar(texto: String): T?
    fun codificar(valor: T): String
}

class Ajuste<T : Any>(
    private val clave: String,
    private val porDefecto: T,
    private val codec: Codec<T>,
    private val almacen: Almacen,
) : ReadWriteProperty<Any?, T> {

    override fun getValue(thisRef: Any?, property: KProperty<*>): T =
        almacen.leer(clave)?.let(codec::decodificar) ?: porDefecto

    override fun setValue(thisRef: Any?, property: KProperty<*>, value: T) {
        almacen.escribir(clave, codec.codificar(value))
    }
}
