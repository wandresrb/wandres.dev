type Peticion
    = Inactiva
    | Cargando
    | Fallida String
    | Cargada (List Usuario)

type alias Model =
    { peticion : Peticion }
