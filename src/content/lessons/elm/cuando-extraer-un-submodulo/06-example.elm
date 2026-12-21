-- Paso intermedio: agrupado y nombrado, sin bucle propio
type alias EstadoFiltro =
    { texto : String, soloActivos : Bool, orden : Orden }

type alias Model =
    { pedidos : List Pedido, filtro : EstadoFiltro }

-- Funciones auxiliares en su modulo, sin Msg ni update
aplicar : EstadoFiltro -> List Pedido -> List Pedido
