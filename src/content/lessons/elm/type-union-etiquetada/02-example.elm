-- Producto: hay un nombre Y una edad Y un correo, todos a la vez
type alias Usuario =
    { nombre : String
    , edad : Int
    , correo : String
    }

-- Suma: es exactamente uno de estos tres casos, nunca dos, nunca ninguno
type MetodoPago
    = Tarjeta
    | Transferencia
    | Efectivo
