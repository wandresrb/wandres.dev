val primeroGrande = run bucle@ {
    numeros.forEach { n -> if (n > 100) return@bucle n }
    null
}

val mejor = numeros.firstOrNull { it > 100 }   // lo mismo, sin acrobacias
