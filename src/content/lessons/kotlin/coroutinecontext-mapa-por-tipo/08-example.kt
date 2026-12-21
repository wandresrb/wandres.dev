val base = Dispatchers.Default + CoroutineName("base")
val ajustado = base + Dispatchers.IO           // gana IO, el nombre sobrevive
val invertido = Dispatchers.IO + base          // gana Default, el nombre sigue igual

val sinNombre = ajustado.minusKey(CoroutineName)
val neutro = EmptyCoroutineContext + ajustado  // identico a ajustado
