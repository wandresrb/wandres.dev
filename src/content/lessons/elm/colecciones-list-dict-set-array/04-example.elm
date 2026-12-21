type alias Model =
    { usuarios : Dict Int Usuario
    , seleccionados : Set Int
    }

-- Actualizar uno concreto no recorre la coleccion entera
renombrar : Int -> String -> Model -> Model
renombrar id nuevo modelo =
    { modelo
        | usuarios =
            Dict.update id (Maybe.map (\u -> { u | nombre = nuevo })) modelo.usuarios
    }

-- Pertenencia y unicidad, sin duplicados posibles por construccion
alternar : Int -> Set Int -> Set Int
alternar id conjunto =
    if Set.member id conjunto then
        Set.remove id conjunto

    else
        Set.insert id conjunto
