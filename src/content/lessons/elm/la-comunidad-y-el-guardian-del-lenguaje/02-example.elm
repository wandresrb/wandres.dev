-- Huella visible del modelo: no puedes inventar tu propia sintaxis.
-- Los operadores personalizados quedaron reservados al nucleo,
-- para que leer codigo ajeno no exija aprender un dialecto nuevo.

-- En su lugar, funciones con nombre y el pipe de siempre
aplicarDescuento : Int -> Int -> Int
aplicarDescuento porcentaje base =
    base - (base * porcentaje // 100)

precioFinal : Int -> Int
precioFinal base =
    base
        |> aplicarDescuento 10
        |> max 0
