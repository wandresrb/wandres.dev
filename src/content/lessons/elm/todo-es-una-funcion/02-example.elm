-- Sin palabra clave y sin return: el cuerpo ES el valor devuelto
doble : Int -> Int
doble n =
    n * 2

-- Una definicion sin argumentos no es una funcion de cero argumentos:
-- es sencillamente un valor, y se calcula una sola vez
limite : Int
limite =
    18

-- let introduce definiciones locales, con las mismas reglas
precioFinal : Float -> Float -> Float
precioFinal base descuento =
    let
        rebaja =
            base * descuento

        neto =
            base - rebaja
    in
    neto * 1.21
