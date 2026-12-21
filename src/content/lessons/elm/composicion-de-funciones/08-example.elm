-- 1. Cadenas largas: la firma desaparece de la vista
procesar =
    String.trim >> String.toLower >> String.words >> List.sort >> String.join "-"

-- 2. El error de tipo aparece lejos del punto donde esta el fallo:
--    el compilador senala la composicion entera, no el eslabon culpable

-- 3. Sin anotacion, una definicion sin argumentos puede quedar
--    demasiado generalizada y obligar a escribir la firma a mano
