@OptIn(ExperimentalForeignApi::class)
fun ejemploPunteros() = memScoped {
    val n = alloc<IntVar>()            // reserva un int en memoria nativa
    n.value = 42
    val p: CPointer<IntVar> = n.ptr
    println(p.pointed.value)           // 42

    val buffer = allocArray<ByteVar>(256)
    buffer[0] = 'K'.code.toByte()
    val opaco: COpaquePointer = buffer  // se pierde el tipo, no la direccion
    val recuperado = opaco.reinterpret<ByteVar>()
    println(recuperado[0])
}
