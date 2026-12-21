@OptIn(ExperimentalForeignApi::class)
fun registrar(cb: CPointer<CFunction<(Int, COpaquePointer?) -> Unit>>) { /* ... */ }

@OptIn(ExperimentalForeignApi::class)
fun instalar(estado: Estado) {
    val ref = StableRef.create(estado)          // ancla el objeto Kotlin
    registrar(staticCFunction { codigo, datos ->
        val e = datos!!.asStableRef<Estado>().get()
        e.recibir(codigo)
    })
    // ref.dispose() cuando la biblioteca garantice que no habra mas llamadas
}
