-- El compilador ya garantiza la forma del resultado
buscar : String -> List Usuario -> Maybe Usuario

-- Lo que ningun tipo puede garantizar es el criterio
-- Que la busqueda ignore mayusculas y acentos
-- Que devuelva el primero por antiguedad y no por orden de lista
-- Que un nombre vacio no case con todo el mundo
