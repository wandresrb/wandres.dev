-- La tuberia lleva el dato; la composicion fabrica un eslabon
resumen : List Comentario -> String
resumen comentarios =
    comentarios
        |> List.filter (.autor >> .verificado)
        |> List.map (.texto >> String.trim >> String.left 80)
        |> String.join " | "

-- La equivalencia que conviene tener presente
lista |> List.map (f >> g)
lista |> List.map f |> List.map g
