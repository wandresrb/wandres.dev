-- El alias Usuario define ademas esta funcion, sin escribirla tu
-- Usuario : String -> Int -> Bool -> Usuario

ada : Usuario
ada =
    Usuario "Ada" 36 True

-- Equivale exactamente a construirlo campo a campo
adaLiteral : Usuario
adaLiteral =
    { nombre = "Ada", edad = 36, activo = True }
