sealed interface ErrorRed {
    data object SinConexion : ErrorRed
    data object TiempoAgotado : ErrorRed
    data object SesionCaducida : ErrorRed
    data class SinPermiso(val motivo: String?) : ErrorRed
    data object NoEncontrado : ErrorRed
    data class Validacion(val campos: Map<String, String>) : ErrorRed
    data class DemasiadasPeticiones(val esperaSegundos: Long?) : ErrorRed
    data class Servidor(val codigo: Int) : ErrorRed
    data class ContratoRoto(val detalle: String) : ErrorRed
}

suspend fun <T> ejecutar(bloque: suspend () -> T): Resultado<T> = try {
    Resultado.Exito(bloque())
} catch (e: CancellationException) {
    throw e                                   // jamas se captura
} catch (e: UnknownHostException) {
    Resultado.Error(ErrorRed.SinConexion)
} catch (e: SocketTimeoutException) {
    Resultado.Error(ErrorRed.TiempoAgotado)
} catch (e: IOException) {
    Resultado.Error(ErrorRed.SinConexion)
} catch (e: SerializationException) {
    Resultado.Error(ErrorRed.ContratoRoto(e.message.orEmpty()))
} catch (e: HttpException) {
    Resultado.Error(traducirCodigo(e))
}
