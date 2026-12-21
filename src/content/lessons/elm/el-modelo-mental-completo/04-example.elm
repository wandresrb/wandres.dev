-- El mismo eje, expresado como tipos, en las cuatro puertas del programa.

Http.get : { url : String, expect : Expect msg } -> Cmd msg
Time.every : Float -> (Posix -> msg) -> Sub msg
Random.generate : (a -> msg) -> Generator a -> Cmd msg
port guardar : Value -> Cmd msg
port llegoAlgo : (Value -> msg) -> Sub msg

-- Observa el patron: todas devuelven Cmd o Sub, jamas el resultado.
-- Y todas reciben una funcion que nombra el mensaje de vuelta.
-- Ese es el contrato completo del ecosistema, sin excepciones.
