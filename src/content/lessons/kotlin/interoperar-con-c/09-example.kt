@OptIn(ExperimentalForeignApi::class)
fun leerLinea(ruta: String): String? = memScoped {
    val f = fopen(ruta, "r") ?: return null
    try {
        val buf = allocArray<ByteVar>(4096)
        if (fgets(buf, 4096, f) == null) null else buf.toKString()
    } finally {
        fclose(f)                       // el arena no sabe nada de descriptores
    }
}

// Cuando el dato debe sobrevivir al bloque, la reserva es manual y el
// emparejamiento con la liberacion pasa a ser responsabilidad tuya.
@OptIn(ExperimentalForeignApi::class)
class Buffer(tam: Int) {
    private val datos = nativeHeap.allocArray<ByteVar>(tam)
    fun cerrar() = nativeHeap.free(datos)
}
