type alias Usuario =
    { nombre : String
    , edad : Int
    , activo : Bool
    }

-- Produce un record NUEVO; ada sigue teniendo 36
cumplirAnios : Usuario -> Usuario
cumplirAnios u =
    { u | edad = u.edad + 1 }

-- Varios campos a la vez, separados por comas
renombrarYDesactivar : String -> Usuario -> Usuario
renombrarYDesactivar nuevo u =
    { u | nombre = nuevo, activo = False }

-- El original permanece intacto y ambos coexisten
ada : Usuario
ada =
    Usuario "Ada" 36 True

adaMayor : Usuario
adaMayor =
    cumplirAnios ada        -- edad 37, mientras ada sigue en 36
