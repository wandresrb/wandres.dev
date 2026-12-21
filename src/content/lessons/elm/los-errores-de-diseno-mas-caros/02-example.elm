-- Sintoma: el tipo admite mucho mas de lo que el mundo permite.

type alias Model =
    { cargando : Bool
    , error : String        -- vacio significa que no hay error
    , datos : List Fila     -- vacio significa que no hay datos... o si?
    , seleccion : Maybe Fila
    , guardando : Bool
    , guardado : Bool
    , editando : Bool
    }

-- Combinaciones representables: 2*2*2*2 booleanos por los casos de
-- error, datos y seleccion. Del orden de cientos.
-- Combinaciones reales del dominio: cinco o seis.
