type EstadoCarga
    = Inactivo
    | Cargando
    | Exito (List Usuario)
    | Error Http.Error

type alias Model =
    { usuarios : EstadoCarga }
