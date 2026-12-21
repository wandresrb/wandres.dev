-- Filtrar y transformar de una vez, descartando lo que no convierte
List.filterMap String.toInt [ "1", "dos", "3" ]    -- [ 1, 3 ]

-- Aplanar una lista de listas producida por la transformacion
List.concatMap etiquetasDe articulos

-- Los que sustituyen a un bucle con salida anticipada
List.any esUrgente tareas        -- Bool
List.all estaValidado campos     -- Bool
List.member "elm" lenguajes      -- Bool

-- Ordenar por un criterio derivado, sin comparador manual
List.sortBy .apellido usuarios
List.sortWith compararPrioridad tareas

-- Y el equivalente de un indice, cuando de verdad hace falta
List.indexedMap (\i x -> String.fromInt i ++ ": " ++ x) filas
