-- La exhaustividad obliga a decidir, pero no juzga la decision
type Suscripcion
    = Gratuita
    | Mensual
    | Anual
    | Cortesia

descuento : Suscripcion -> Int
descuento suscripcion =
    case suscripcion of
        Gratuita ->
            0

        Mensual ->
            10

        Anual ->
            20

        -- Compila, cubre el caso y regala el producto entero
        Cortesia ->
            100
