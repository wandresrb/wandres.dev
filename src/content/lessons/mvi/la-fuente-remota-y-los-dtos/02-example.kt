internal interface CatalogoApi {

    @GET("v2/catalogo/{categoria}")
    suspend fun productos(
        @Path("categoria") categoria: String,
        @Query("desde") cursor: String? = null,
    ): List<ProductoDto>
}
