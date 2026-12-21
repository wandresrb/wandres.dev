-- Veredicto: funcion. El orden lo decide y lo guarda el padre.
verTabla :
    { columnas : List (Columna a)
    , filas : List a
    , orden : Orden
    , alOrdenar : Columna a -> msg
    }
    -> Html msg

-- Veredicto: submodulo. Estado propio, peticiones propias, dos instancias.
module Autocompletar exposing (Model, Msg, Evento, init, update, view, subscriptions)

-- Veredicto: submodulo por pagina, con la union como enrutador
type Pagina
    = Inicio Inicio.Model
    | Detalle Detalle.Model
    | NoEncontrada
