interface Identificable { val clave: String }

@JvmInline
value class IdCuenta(val valor: Long) : Identificable {
    override val clave: String get() = "cuenta:" + valor
}

fun porConcreto(id: IdCuenta): String = id.clave        // plano
fun porInterfaz(i: Identificable): String = i.clave     // recibe un objeto
