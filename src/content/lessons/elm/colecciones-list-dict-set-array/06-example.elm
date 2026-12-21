-- Adecuado: la posicion es parte del significado del dato
tablero : Array Celda

celda : Int -> Array Celda -> Maybe Celda
celda i =
    Array.get i

-- Inadecuado: aqui el indice solo suple a una identidad de verdad
-- usuarios : Array Usuario   -- borrar uno desplaza a todos los demas
