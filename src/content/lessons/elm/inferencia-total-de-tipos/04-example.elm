-- Que hace el compilador con esto, linea a linea
etiqueta prefijo item =
    prefijo ++ String.fromInt item.cantidad

-- 1. prefijo recibe un hueco fresco:      prefijo : a
-- 2. item recibe otro hueco fresco:       item    : b
-- 3. item.cantidad exige un record:       b = { c | cantidad : d }
-- 4. String.fromInt exige un entero:      d = Int
-- 5. ++ exige appendable y devuelve lo mismo que sus operandos
-- 6. el operando derecho es String, luego appendable = String
-- 7. por unificacion:                     a = String
-- Resultado: etiqueta : String -> { c | cantidad : Int } -> String
