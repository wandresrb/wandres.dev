class ObtenerCarritoConDescuentos(
    private val carritos: CarritoRepository,
    private val promos: PromocionRepository,
) {
    operator fun invoke(usuario: UsuarioId): Flow<Carrito> =
        combine(carritos.observar(usuario), promos.vigentes()) { carrito, promociones ->
            carrito.aplicar(promociones)   // la regla vive aqui, no en la pantalla
        }
}
