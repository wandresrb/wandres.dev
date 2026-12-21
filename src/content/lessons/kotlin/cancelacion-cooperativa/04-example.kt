// Este bucle ignora la cancelacion por completo
val incancelable = scope.launch(Dispatchers.Default) {
    var i = 0L
    while (i < 5_000_000_000) {
        i += hash(i)          // ningun punto de suspension
    }
}
incancelable.cancel()         // no detiene nada
