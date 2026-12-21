-- Con funcion anonima: el argumento aparece tres veces y no aporta nada
List.map (\nombre -> String.toUpper (String.trim nombre)) nombres

-- Compuesta: se nombra la receta, no el ingrediente
List.map (String.trim >> String.toUpper) nombres

-- Muy comun al construir predicados y comparadores
esVacio : String -> Bool
esVacio =
    String.trim >> String.isEmpty

-- Y al adaptar accesores dentro de una ordenacion
List.sortBy (.usuario >> .apellido) comentarios
