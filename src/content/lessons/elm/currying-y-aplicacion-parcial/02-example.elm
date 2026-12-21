-- Estas dos firmas son el mismo tipo; la flecha asocia a la derecha
sumar : Int -> Int -> Int
sumar : Int -> (Int -> Int)

sumar a b =
    a + b

-- Y estas dos aplicaciones son la misma aplicacion
sumar 2 3        -- 5
(sumar 2) 3      -- 5

-- Porque aplicar liga a la izquierda: primero sumar 2, despues el 3
