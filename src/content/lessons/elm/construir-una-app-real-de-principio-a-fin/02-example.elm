-- Paso 1: el dominio, sin pensar todavia en pantallas.

type Peticion e a
    = Ociosa
    | Cargando
    | Fallida e
    | Lista a

type alias Informe =
    { id : IdInforme
    , titulo : String
    , periodo : Periodo
    , filas : List Fila
    }

-- Paso 2: el Model como composicion de esos estados.

type alias Model =
    { clave : Nav.Key
    , ruta : Route
    , sesion : Sesion
    , informe : Peticion ErrorApi Informe
    , filtros : Filtros
    }
