-- Tramo tres, version de la semana dos: compila y admite estados imposibles
type alias Model =
    { cargando : Bool, datos : Maybe Datos, error : Maybe String }

-- Tramo tres, version madura: los estados imposibles no se pueden escribir
type Estado
    = Inactivo
    | Cargando
    | Cargado Datos
    | Fallido Error
