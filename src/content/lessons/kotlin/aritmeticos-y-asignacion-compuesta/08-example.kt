var inmutable: List<Int> = listOf(1, 2)
inmutable += 3          // plus: crea una lista nueva y reasigna

val mutable = mutableListOf(1, 2)
mutable += 3            // plusAssign: modifica la lista existente

var ambas: MutableList<Int> = mutableListOf(1, 2)
ambas += 3              // plusAssign: plus devuelve List y no encaja en el tipo declarado
