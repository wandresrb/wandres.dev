// 1.0
public fun etiquetas(): List<String> = emptyList()

// 1.1: mas general y por tanto mas amable... y sin embargo incompatible
public fun etiquetas(): Collection<String> = emptyList()
