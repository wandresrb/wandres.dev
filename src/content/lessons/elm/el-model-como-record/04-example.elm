-- Mal: total y visibles son derivables de usuarios y textoBusqueda
type alias ModelRedundante =
    { usuarios : List Usuario
    , textoBusqueda : String
    , total : Int
    , visibles : List Usuario
    }

-- Bien: solo lo esencial en el modelo, lo demas se calcula en view
type alias ModelMinimo =
    { usuarios : List Usuario
    , textoBusqueda : String
    }

visibles : ModelMinimo -> List Usuario
visibles m =
    List.filter (\u -> String.contains m.textoBusqueda u.nombre) m.usuarios

total : ModelMinimo -> Int
total m =
    List.length m.usuarios
