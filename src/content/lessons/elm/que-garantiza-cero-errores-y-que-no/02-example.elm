-- Este programa compila, no lanza nada y esta mal
-- El tipo es cierto: devuelve un Int. El negocio es falso.
precioConDescuento : Int -> Int -> Int
precioConDescuento base porcentaje =
    base - (base * porcentaje // 100) - 1

-- El compilador confirma que hay un Int al final.
-- Nadie confirma que ese Int sea el precio que el cliente debe pagar.
