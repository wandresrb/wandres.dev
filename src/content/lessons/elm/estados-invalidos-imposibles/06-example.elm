-- La seleccion solo existe donde hay lista, y por tanto no puede colgar
type Peticion
    = Inactiva
    | Cargando
    | Fallida String
    | Cargada Seleccion

type alias Seleccion =
    { anteriores : List Usuario
    , actual : Usuario
    , siguientes : List Usuario
    }
