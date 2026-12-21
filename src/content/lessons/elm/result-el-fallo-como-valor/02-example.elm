-- Dos parametros de tipo: el error a la izquierda, el exito a la derecha
type Result error value
    = Ok value
    | Err error

validarEdad : String -> Result String Int
validarEdad texto =
    case String.toInt texto of
        Nothing ->
            Err "La edad debe ser un numero entero"

        Just n ->
            if n < 0 then
                Err "La edad no puede ser negativa"

            else if n > 130 then
                Err "Esa edad no parece verosimil"

            else
                Ok n
