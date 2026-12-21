-- Frontera por dominio: un tipo opaco y su vocabulario
module Cesta exposing (Cesta, vacia, agregar, total, articulos)

type Cesta
    = Cesta (List Linea)

agregar : Producto -> Int -> Cesta -> Cesta
agregar producto cantidad (Cesta lineas) =
    Cesta (fusionar producto cantidad lineas)

-- La vista es otra cosa, y es solo una funcion
verCesta : Cesta -> Html msg
verCesta cesta =
    ul [] (List.map verLinea (Cesta.articulos cesta))
