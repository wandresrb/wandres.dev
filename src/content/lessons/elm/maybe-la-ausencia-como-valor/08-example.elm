-- Modelo pobre: dos combinaciones imposibles caben en estos tres campos
type alias ModeloPobre =
    { cargando : Bool
    , datos : Maybe (List Chiste)
    , error : Maybe String
    }

-- Modelo honesto: cada estado es un constructor y ninguno se solapa
type EstadoRemoto
    = NoSolicitado
    | Cargando
    | Fallido String
    | Cargado (List Chiste)
