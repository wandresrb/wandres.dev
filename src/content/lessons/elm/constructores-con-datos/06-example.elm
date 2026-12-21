-- Antipatron: los campos no estan correlacionados y hay que rezar
type alias ModelPlano =
    { cargando : Bool
    , usuarios : List Usuario
    , error : Maybe String
    }

-- Legal, absurdo, y el compilador no dira nada
imposible : ModelPlano
imposible =
    { cargando = True, usuarios = [ usuarioX ], error = Just "fallo" }
