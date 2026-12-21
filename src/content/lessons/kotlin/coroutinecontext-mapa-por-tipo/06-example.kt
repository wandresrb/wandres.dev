suspend fun inspeccionar() {
    val ctx = coroutineContext
    println(ctx[CoroutineName]?.name)              // la clave es el companion
    println(ctx[Job]?.isActive)
    println(ctx[ContinuationInterceptor])          // aqui aparece el dispatcher

    // Plegado sobre todos los elementos presentes
    val cuantos = ctx.fold(0) { acc, _ -> acc + 1 }
    println("elementos en el contexto: $cuantos")
}
