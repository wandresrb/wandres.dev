-- Sin parentesis: tres entradas, un Int de salida
a : Int -> Int -> Int -> Int

-- Con parentesis: una funcion como PRIMER argumento
b : (Int -> Int) -> Int -> Int

-- Firmas reales de orden superior
map : (a -> b) -> List a -> List b
filter : (a -> Bool) -> List a -> List a
foldl : (a -> b -> b) -> b -> List a -> b
