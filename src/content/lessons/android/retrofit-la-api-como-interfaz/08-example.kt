suspend fun cargarProducto(id: String): ResultadoDominio<Producto> = try {
    val respuesta = api.producto(id)
    ResultadoDominio.Exito(respuesta)
} catch (e: HttpException) {
    ResultadoDominio.Fallo(traducirCodigo(e.code(), e.response()?.errorBody()))
} catch (e: IOException) {
    ResultadoDominio.Fallo(ErrorDominio.SinConexion)
}
