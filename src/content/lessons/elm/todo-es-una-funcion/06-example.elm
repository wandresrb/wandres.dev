-- El estilo con receptor implicito, tal como se escribe en otros lenguajes:
-- texto.toUpperCase().trim()

-- En Elm el verbo va delante y el dato es un argumento mas
String.trim (String.toUpper texto)

-- Las funciones son valores: se guardan, se pasan y se devuelven
incrementar : Int -> Int
incrementar =
    \n -> n + 1

-- Los operadores tambien son funciones cuando se les ponen parentesis
List.foldl (+) 0 [ 1, 2, 3 ]     -- 6

-- Y los constructores de un custom type son funciones sin mas
type Estado
    = Cargando
    | Listo String

marcarListos : List String -> List Estado
marcarListos =
    List.map Listo
