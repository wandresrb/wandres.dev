-- La anotacion no informa: restringe. Aqui el tipo principal seria a -> a
identidad : Int -> Int
identidad x =
    x

-- Sin anotacion, el mismo cuerpo se infiere como el mas general posible
identidadGeneral x =
    x
