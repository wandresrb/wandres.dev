-- Entidades por identidad, orden aparte, y ninguna duplicacion de datos
type alias Model =
    { usuarios : Dict Int Usuario
    , orden : List Int
    }

visibles : Model -> List Usuario
visibles modelo =
    List.filterMap (\id -> Dict.get id modelo.usuarios) modelo.orden
