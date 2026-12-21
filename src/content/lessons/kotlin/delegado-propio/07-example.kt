@Retention(AnnotationRetention.RUNTIME)
@Target(AnnotationTarget.PROPERTY)
annotation class Clave(val nombre: String)

// caro: solo desde provideDelegate, nunca desde getValue
fun claveDe(propiedad: KProperty<*>): String =
    propiedad.annotations.filterIsInstance<Clave>().firstOrNull()?.nombre
        ?: propiedad.name
