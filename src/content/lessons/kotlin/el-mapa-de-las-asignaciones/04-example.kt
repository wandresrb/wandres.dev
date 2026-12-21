val resultado = usuarios
    .filter { it.activo }        // ArrayList nuevo, mas los redimensionados
    .map { it.edad }             // ArrayList nuevo de Integer empaquetados
    .filter { it > 18 }          // ArrayList nuevo
    .map { it * 2 }              // ArrayList nuevo
    .take(10)                    // ArrayList nuevo con diez elementos
