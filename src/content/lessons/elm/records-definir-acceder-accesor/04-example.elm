-- Las dos formas son equivalentes
ada.nombre          -- "Ada"
.nombre ada         -- "Ada"

-- El accesor suelto es una funcion y por tanto se pasa como argumento
nombres : List Usuario -> List String
nombres =
    List.map .nombre

-- Su firma es polimorfica gracias a la variable de fila
-- .nombre : { a | nombre : b } -> b

mayoresDeEdad : List Usuario -> List Usuario
mayoresDeEdad =
    List.filter (\u -> u.edad >= 18)

-- Y se compone como cualquier otra funcion
inicial : Usuario -> String
inicial =
    .nombre >> String.left 1
