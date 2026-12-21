@JvmInline value class Centimos(val valor: Long)

fun aplicarDescuento(importe: Centimos): Centimos = Centimos(importe.valor * 9 / 10)

@JvmName("aplicarDescuentoJava")
fun aplicarDescuentoParaJava(importeEnCentimos: Long): Long =
    aplicarDescuento(Centimos(importeEnCentimos)).valor
