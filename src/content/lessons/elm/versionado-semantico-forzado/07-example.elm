-- Misma firma, semantica distinta: pasa como PATCH sin objecion
ordenar : List Int -> List Int
ordenar = List.sort

ordenar : List Int -> List Int
ordenar = List.sort >> List.reverse
