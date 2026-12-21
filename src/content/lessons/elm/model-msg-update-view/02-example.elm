type alias Model =
    { cuenta : Int
    , nombre : String
    , cargando : Bool
    }

inicial : Model
inicial =
    { cuenta = 0, nombre = "", cargando = False }
