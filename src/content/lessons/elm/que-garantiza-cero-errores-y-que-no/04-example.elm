-- Los residuos, uno por uno
sinImplementar : Int -> Int
sinImplementar n =
    Debug.todo "pendiente"

noTermina : Int -> Int
noTermina n =
    noTermina (n + 1)

-- Un fallo enmascarado: no rompe, pero miente
edadDelUsuario : Int
edadDelUsuario =
    Maybe.withDefault 0 (String.toInt "treinta")
