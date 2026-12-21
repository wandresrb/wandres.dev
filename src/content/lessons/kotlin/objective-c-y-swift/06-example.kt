@ObjCName(swiftName = "Session", name = "MOTSession")
class Sesion(private val token: String) {

    @Throws(RedException::class)
    suspend fun cargar(id: String): Perfil = cliente.perfil(id)

    @ShouldRefineInSwift
    fun crudo(datos: ByteArray): ByteArray = transformar(datos)

    @HiddenFromObjC
    internal fun diagnostico(): String = token.take(4)
}
