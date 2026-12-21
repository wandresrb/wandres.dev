-- Antipatron: el update no sabe que esta pasando.

type Msg
    = Clic String
    | Cambio String String
    | ConDatos (Result Http.Error Value)

-- Peor todavia: el update abdica de su papel.
type Msg
    = Aplicar (Model -> Model)

-- Idiomatico: cada constructor nombra un hecho del mundo.
type Msg
    = PidioExportar Formato
    | EscribioFiltroDeTexto String
    | SeleccionoFila IdFila
    | LlegoElInforme (Result ErrorApi Informe)
    | CaducoLaSesion
