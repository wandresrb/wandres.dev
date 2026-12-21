interface ApiCatalogo {
    @GET("v1/productos/{id}")
    suspend fun producto(
        @Path("id") id: String,
        @Query("expandir") expandir: List<String> = emptyList(),
    ): Producto

    @POST("v1/pedidos")
    suspend fun crearPedido(
        @Header("Idempotency-Key") clave: String,
        @Body pedido: PedidoNuevo,
    ): Response<PedidoCreado>
}
