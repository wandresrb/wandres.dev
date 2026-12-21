-- Aplicacion parcial: dar menos argumentos devuelve una funcion
saludarA : String -> String -> String
saludarA saludo nombre =
    saludo ++ ", " ++ nombre

hola : String -> String
hola =
    saludarA "Hola"

-- hola "Ada" produce "Hola, Ada"

-- El mismo mecanismo, usado sin darte cuenta, en toda la biblioteca
mayores : List Int -> List Int
mayores =
    List.filter (\n -> n > 18)
