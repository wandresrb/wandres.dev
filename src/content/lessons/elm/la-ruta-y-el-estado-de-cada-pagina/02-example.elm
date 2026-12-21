-- Modelo plano: casi ninguna combinacion es legitima
type alias ModelPlano =
    { ruta : Route
    , articulos : List Articulo
    , cargando : Bool
    , error : Maybe String
    , articuloActual : Maybe Articulo
    , borrador : String
    }

-- Modelo indexado: el estado vive dentro de su pantalla
type alias Model =
    { key : Nav.Key
    , sesion : Sesion
    , page : Page
    }

type Page
    = Inicio
    | Articulos (Estado (List Articulo))
    | Detalle Int (Estado Articulo)
    | Editor Borrador
    | NoEncontrado

type Estado a
    = Cargando
    | Cargado a
    | Fallo Error
