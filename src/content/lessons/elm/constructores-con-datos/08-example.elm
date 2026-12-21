type Arbol a
    = Vacio
    | Nodo a (Arbol a) (Arbol a)

-- Los tipos mas usados de Elm no son magia del lenguaje:
-- son tipos suma normales que cualquiera podria haber escrito
type Maybe a
    = Nothing
    | Just a

type Result error valor
    = Err error
    | Ok valor
