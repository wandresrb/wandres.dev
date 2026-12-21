-- Composicion: pegar dos funciones sin nombrar el dato
-- (>>) : (a -> b) -> (b -> c) -> (a -> c)

totalDePagados : List Pedido -> Float
totalDePagados =
    List.filter esPagado >> List.map .total >> List.sum
