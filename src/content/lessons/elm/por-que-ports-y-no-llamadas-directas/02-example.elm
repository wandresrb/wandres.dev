-- Esto NO existe en Elm, y la lección es por qué
-- foreign eval : String -> Int

-- Lo que sí existe: una declaración de buzón
port module Main exposing (main)

-- Salida: describe un envío, no lo ejecuta
port guardar : String -> Cmd msg

-- Entrada: describe una escucha, no la resuelve
port llegoAlgo : (String -> msg) -> Sub msg
