@JvmInline value class IdCuenta(val valor: Long)
@JvmInline value class Correo(val texto: String)

fun a(id: IdCuenta?) { }        // envuelve: no hay Long nulable primitivo
fun b(c: Correo?) { }           // no envuelve: la referencia nula ya sirve
