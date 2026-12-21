-- Cada eslabon es una aplicacion parcial: le falta exactamente el dato
"a,b,c"
    |> String.split ","        -- String.split "," : String -> List String
    |> List.map String.trim    -- List.map f : List String -> List String
    |> List.filter esValido    -- List.filter g : List a -> List a
    |> String.join " y "       -- String.join s : List String -> String

-- El dato al final no es estetica: es lo que deja el hueco en el sitio correcto
-- String.split : String -> String -> List String
--                separador  dato
