-- Solo hay una implementacion total posible: devolver el argumento
identidad : a -> a

-- Solo puede reordenar, repetir o descartar: jamas inventar un elemento
barajar : List a -> List a

-- No puede mirar dentro de a: solo aplicar la funcion recibida
mapear : (a -> b) -> Maybe a -> Maybe b

-- En cambio esta firma admite miles de implementaciones distintas
procesar : String -> String
