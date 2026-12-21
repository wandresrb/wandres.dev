import Json.Encode as E

-- Primitivos: totales, sin Result a la vista
E.string : String -> E.Value
E.int    : Int -> E.Value
E.bool   : Bool -> E.Value
E.null   : E.Value

-- Estructuras: la lista recibe el codificador del elemento
E.list   : (a -> E.Value) -> List a -> E.Value
E.object : List ( String, E.Value ) -> E.Value

-- Y la salida a texto, con sangria explicita
E.encode : Int -> E.Value -> String
