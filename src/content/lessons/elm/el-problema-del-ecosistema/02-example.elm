-- El coste de no tener la libreria: se escribe una vez y queda dentro del sistema
module Tabla exposing (Columna, ver, ordenarPor)

type alias Columna a msg =
    { titulo : String
    , celda : a -> Html msg
    , clave : Maybe (a -> String)
    }

ver : List (Columna a msg) -> List a -> Html msg
