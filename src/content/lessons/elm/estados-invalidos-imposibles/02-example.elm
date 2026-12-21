-- Cuatro campos: dos booleanos por dos opcionales
type alias Model =
    { cargando : Bool
    , error : Maybe String
    , usuarios : List Usuario
    , seleccionado : Maybe Usuario
    }
