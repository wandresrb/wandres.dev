-- Ni una anotacion, y aun asi todo tiene un tipo determinado
doble n =
    n * 2

saludar nombre =
    "Hola, " ++ nombre

soloAdultos gente =
    List.filter (\p -> p.edad >= 18) gente
