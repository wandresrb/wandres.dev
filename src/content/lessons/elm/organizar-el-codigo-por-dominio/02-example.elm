-- Renuncia a decir nada: todo es publico, nada se puede tocar
module Cesta exposing (..)

-- Contrato explicito: el tipo viaja, sus constructores no
module Cesta exposing (Cesta, vacia, agregar, quitar, total)

type Cesta
    = Cesta (List Linea)

-- fusionar y normalizar son internas: se pueden reescribir sin avisar
fusionar : Producto -> Int -> List Linea -> List Linea
normalizar : List Linea -> List Linea
