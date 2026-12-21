import kotlin.native.runtime.GC
import kotlin.native.runtime.NativeRuntimeApi

@OptIn(NativeRuntimeApi::class)
fun medirRetencion(bloque: () -> Unit) {
    GC.collect()
    val antes = GC.lastGCInfo?.memoryUsageAfter
    bloque()
    GC.collect()
    val despues = GC.lastGCInfo?.memoryUsageAfter
    println("delta=$antes -> $despues")
}
