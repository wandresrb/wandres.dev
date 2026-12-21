-- Antes: la funcion prometia siempre un resultado
buscar : String -> List Chiste -> Chiste

-- Despues: el dominio admite que no haya ninguno
buscar : String -> List Chiste -> Maybe Chiste
