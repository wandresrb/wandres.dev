-- Sintoma: tres campos opcionales que se coordinan a mano
type alias ModeloDebil =
    { cargando : Bool, datos : Maybe (List Item), error : Maybe String }

-- Cura: un custom type donde los estados imposibles no existen
type Estado
    = Inactivo
    | Cargando
    | Listo (List Item)
    | Fallo String
