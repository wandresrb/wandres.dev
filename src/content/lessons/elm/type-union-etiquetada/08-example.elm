-- Suma en el nivel exterior, producto dentro de una de sus variantes
type Sesion
    = Anonima
    | Iniciada Credenciales

type alias Credenciales =
    { usuario : String
    , caducidad : Int
    }
