-- Transformar cada elemento: la salida se fabrica solo con la funcion dada
List.map : (a -> b) -> List a -> List b

-- Quedarse con algunos: el tipo no cambia, luego no puede modificarlos
List.filter : (a -> Bool) -> List a -> List a

-- Reducir a un solo valor acumulando de derecha a izquierda
List.foldr : (a -> b -> b) -> b -> List a -> b

-- Aplicar dentro del envoltorio sin abrirlo a mano
Maybe.map : (a -> b) -> Maybe a -> Maybe b

-- Encadenar operaciones que a su vez pueden faltar
Maybe.andThen : (a -> Maybe b) -> Maybe a -> Maybe b

-- Dos huecos independientes: el error y el valor viajan por separado
Result.map : (a -> b) -> Result e a -> Result e b
