val saldos = movimientos.runningFold(0L) { acc, m -> acc + m.importe }   // la historia
val saldoFinal = movimientos.sumOf { it.importe }                        // solo el total
val masCaro = productos.maxByOrNull { it.precio }                        // fold disfrazado
