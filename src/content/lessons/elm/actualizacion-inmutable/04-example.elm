type alias Modelo =
    { usuarios : List Usuario     -- puede tener diez mil elementos
    , filtro : String
    , pagina : Int
    }

-- Esta actualizacion NO copia la lista de usuarios: la comparte
irAPagina : Int -> Modelo -> Modelo
irAPagina n modelo =
    { modelo | pagina = n }
