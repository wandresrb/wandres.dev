import kotlin.properties.ReadWriteProperty
import kotlin.reflect.KProperty

class Columna<T>(val clave: String) : ReadWriteProperty<Entidad, T> {
    override fun getValue(thisRef: Entidad, property: KProperty<*>): T =
        thisRef.datos[clave] as T

    override fun setValue(thisRef: Entidad, property: KProperty<*>, value: T) {
        thisRef.datos[clave] = value
    }
}

class ColumnaFactory<T>(private val claveExplicita: String? = null) {
    operator fun provideDelegate(thisRef: Entidad, prop: KProperty<*>): Columna<T> {
        val clave = claveExplicita ?: prop.name
        require(clave.all { it.isLowerCase() || it == '_' }) {
            "clave invalida para ${prop.name}: $clave"
        }
        thisRef.esquema += clave          // registro en el contenedor
        return Columna(clave)
    }
}

fun <T> columna(clave: String? = null) = ColumnaFactory<T>(clave)
