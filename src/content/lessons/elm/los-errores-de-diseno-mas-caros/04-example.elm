-- Salida: convertir las banderas en una union que nombre situaciones.

type EstadoPanel
    = Vacio
    | Cargando
    | Fallido ErrorApi
    | Mostrando (List Fila) (Maybe Fila)
    | Guardando (List Fila)

type alias Model =
    { panel : EstadoPanel
    , filtros : Filtros
    }
