-- Un alias puede nombrar cualquier tipo existente
type alias Metros = Float
type alias Punto = ( Float, Float )
type alias Validador = String -> Bool

type alias Usuario =
    { nombre : String
    , edad : Int
    , activo : Bool
    }
