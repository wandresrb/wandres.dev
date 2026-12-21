-- Idea del algoritmo, escrita como si fuera Elm
diff : Nodo -> Nodo -> List Parche
diff anterior nuevo =
    if identicos anterior nuevo then
        []
        -- Mismo objeto en memoria: nada puede haber cambiado

    else
        case ( anterior, nuevo ) of
            ( Elemento a, Elemento b ) ->
                if a.etiqueta /= b.etiqueta then
                    [ Reemplazar nuevo ]

                else
                    diffHechos a.hechos b.hechos ++ diffHijos a.hijos b.hijos

            _ ->
                [ Reemplazar nuevo ]
