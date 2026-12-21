// invariante entre dominios: no pertenece a ninguno de los dos
// mal: cada lado valida lo que puede y confia en el otro
carrito.anadir(sku, n)             // comprueba stock leyendo inventario
inventario.reservar(sku, n)        // comprueba carrito leyendo carrito

// bien: la invariante revela un dominio propio con su superficie
reservas.reservarParaCarrito(sku, n)   // unico lugar donde la regla vive
