-- El tipo principal es siempre el mas general que el cuerpo permite
primero : List a -> Maybe a
primero lista =
    List.head lista

-- Restringidas: el compilador las resuelve en cada punto de uso
maximo : comparable -> comparable -> comparable
maximo a b =
    if a > b then a else b

-- maximo 3 7          usa comparable = number
-- maximo "ala" "brisa" usa comparable = String
-- maximo 3 "brisa"     no compila: un solo comparable, dos tipos
