-- Grietas reconocidas de la promesa
-- 1. Debug.todo detiene el programa a proposito: es un marcador de trabajo pendiente
siguiente : Estado -> Estado
siguiente estado =
    Debug.todo "pendiente de implementar"

-- 2. La recursion sin caso base no termina; el tipo no dice nada del tiempo
bucle : Int -> Int
bucle n =
    bucle (n + 1)

-- 3. Un Maybe mal resuelto no rompe, pero puede mentir
edad : Int
edad =
    Maybe.withDefault 0 (String.toInt "no es un numero")
