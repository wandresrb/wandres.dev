-- Una funcion general
sumar : Int -> Int -> Int
sumar a b =
    a + b

-- Y una familia de funciones especializadas, sin escribir ninguna fabrica
incrementar : Int -> Int
incrementar =
    sumar 1

sumarDiez : Int -> Int
sumarDiez =
    sumar 10

-- Los operadores tambien se aplican parcialmente si se les ponen parentesis
saludar : String -> String
saludar =
    (++) "Hola, "

-- Y por eso esto se lee sin ruido
List.map (sumar 10) [ 1, 2, 3 ]          -- [ 11, 12, 13 ]
List.filter (\n -> n > 2) [ 1, 2, 3, 4 ] -- [ 3, 4 ]
List.map (String.repeat 3) [ "ab", "c" ] -- [ "ababab", "ccc" ]
