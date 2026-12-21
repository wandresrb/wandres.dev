type alias Model =
    { textoBusqueda : String
    , usuarios : List Usuario
    , seleccionado : Maybe Int
    , cargando : Bool
    , error : Maybe String
    }

init : () -> ( Model, Cmd Msg )
init _ =
    ( { textoBusqueda = ""
      , usuarios = []
      , seleccionado = Nothing
      , cargando = False
      , error = Nothing
      }
    , Cmd.none
    )
