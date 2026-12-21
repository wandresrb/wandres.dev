-- Antipatron: banderas independientes para estados que se excluyen
type alias Pedido =
    { enviado : Bool
    , entregado : Bool
    , cancelado : Bool
    }

-- Nada impide construir esto, y no significa absolutamente nada
absurdo : Pedido
absurdo =
    { enviado = False, entregado = True, cancelado = True }
