// primitivo: un array contiguo de 8 bytes por elemento
val crudos: LongArray = LongArray(1_000_000)

// envuelto: un array de punteros mas un millon de objetos dispersos en el monton
val envueltos: Array<IdCuenta> = Array(1_000_000) { IdCuenta(it.toLong()) }
