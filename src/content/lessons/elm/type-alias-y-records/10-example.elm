-- Alias parametrizado por el resto del record
type alias ConNombre a =
    { a | nombre : String }

-- Sirve para Usuario, para Producto y para cualquiera con nombre
etiquetar : ConNombre a -> String
etiquetar x =
    "Nombre: " ++ x.nombre

-- Un alias NO puede referirse a si mismo: esto no compila
-- type alias Nodo = { valor : Int, hijos : List Nodo }
