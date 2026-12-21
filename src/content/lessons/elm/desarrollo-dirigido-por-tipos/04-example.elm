-- Debug.todo encaja con todo: el compilador no dice nada util
paso : Modelo -> Modelo
paso modelo =
    Debug.todo "aqui"

-- Truco: escribe un valor imposible y el compilador revela lo que esperaba
paso : Modelo -> Modelo
paso modelo =
    ()

-- TYPE MISMATCH: something is off with the body of the paso definition
-- The body is: ()
-- But the type annotation on paso says it should be: Modelo
