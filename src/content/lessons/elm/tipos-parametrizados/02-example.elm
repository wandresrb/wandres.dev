-- Declarar un tipo parametrizado: la minuscula es el hueco
type Maybe a
    = Just a
    | Nothing

type Result e v
    = Ok v
    | Err e

-- Aplicar el constructor produce tipos concretos y distintos
edades : List Int
nombres : List String
matriz : List (List Float)
respuesta : Result String Usuario
