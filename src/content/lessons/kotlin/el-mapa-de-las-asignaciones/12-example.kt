fun informe(pedidos: List<Pedido>): String {
    var texto = ""
    pedidos
        .groupBy { it.cliente }                     // un LinkedHashMap y una lista por clave
        .mapValues { (_, ps) -> ps.sumOf { it.total } }  // otro mapa y un Long empaquetado por clave
        .forEach { (cliente, total) ->
            texto += "$cliente: $total\n"           // una cadena nueva por cliente
        }
    return texto
}
