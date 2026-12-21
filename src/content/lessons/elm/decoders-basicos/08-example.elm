-- El error conserva la ruta y sabe imprimirse
errorToString : Error -> String

-- Un fallo en el tercer elemento de una lista anidada dice algo asi:
-- Problema en el valor de la ruta datos.usuarios[2].edad
-- Se esperaba un entero pero se recibio una cadena
