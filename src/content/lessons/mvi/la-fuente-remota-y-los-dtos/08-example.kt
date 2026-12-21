override suspend fun refrescar(categoria: CategoriaId): Result<Unit> = try {
    val dtos = api.productos(categoria.valor)
    dao.reemplazarCategoria(categoria.valor, dtos.mapNotNull { it.aEntidadONulo() })
    Result.success(Unit)
} catch (e: IOException) {
    Result.failure(FalloDeDatos.SinConexion)
} catch (e: HttpException) {
    Result.failure(if (e.code() == 401) FalloDeDatos.SesionCaducada else FalloDeDatos.Servidor)
}
