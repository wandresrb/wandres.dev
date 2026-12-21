-- Mal: dos procesos en el mismo segundo comparten secuencia
math.randomseed(os.time())

-- Bien en 5.4: sin argumentos usa una fuente razonablemente impredecible
-- y devuelve los dos componentes usados, para poder reproducir despues
local a, b = math.randomseed()
print("semilla registrada:", a, b)

-- Bien cuando se necesita reproducibilidad exacta
math.randomseed(20260804, 7)
