port module Almacen exposing (guardarNota, borrarNota)

-- Un dato sale, ningún mensaje vuelve: por eso el msg es libre
port guardarNota : String -> Cmd msg

-- Sin carga útil, se envía la unidad
port borrarNota : () -> Cmd msg

-- Con varios campos, un record de tipos permitidos
port registrarEvento : { nombre : String, valor : Int } -> Cmd msg
