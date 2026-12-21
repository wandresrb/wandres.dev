val duplicar: (Int) -> Int = { it * 2 }

duplicar(21)          // azucar sintactico
duplicar.invoke(21)   // la llamada real que ocurre debajo

// Ambas expresiones tienen el mismo tipo declarado
val comoInterfaz: Function1<Int, Int> = duplicar
