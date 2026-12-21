-- Los constructores de un custom type son funciones curradas
type Msg
    = Borrar Int
    | Renombrar Int String

-- Borrar : Int -> Msg, asi que sirve directamente como manejador
botonBorrar id =
    button [ onClick (Borrar id) ] [ text "Borrar" ]

-- Y en un map, el constructor viaja sin envoltorio
List.map Borrar [ 1, 2, 3 ]

-- Un decodificador se construye aplicando parcialmente el constructor
decodificarUsuario =
    Decode.map2 Usuario
        (Decode.field "nombre" Decode.string)
        (Decode.field "edad" Decode.int)
