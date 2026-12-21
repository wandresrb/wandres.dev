import kotlin.reflect.KProperty

class Trazador(private var valor: String) {
    operator fun getValue(thisRef: Any?, propiedad: KProperty<*>): String {
        println("get ${propiedad.name} sobre $thisRef")
        return valor
    }

    operator fun setValue(thisRef: Any?, propiedad: KProperty<*>, nuevo: String) {
        println("set ${propiedad.name} = $nuevo")
        valor = nuevo
    }
}

class Perfil {
    var nombre: String by Trazador("anonimo")
}
