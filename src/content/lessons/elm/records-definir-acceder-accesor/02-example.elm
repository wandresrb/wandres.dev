-- Un record literal, con la convencion de comas por delante
ada =
    { nombre = "Ada"
    , edad = 36
    , activo = True
    }

-- Su tipo, escrito de forma anonima
firma : { nombre : String, edad : Int, activo : Bool } -> String
firma u =
    u.nombre

-- Y el mismo tipo, abreviado con un alias
type alias Usuario =
    { nombre : String
    , edad : Int
    , activo : Bool
    }
