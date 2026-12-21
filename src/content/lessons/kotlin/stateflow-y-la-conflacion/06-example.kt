// Mal: la lista es la misma instancia, equals da true, no hay emisión.
_estado.value.items.add(nuevo)

// Bien: instancia nueva, equals da false, emisión garantizada.
_estado.update { it.copy(items = it.items + nuevo) }
