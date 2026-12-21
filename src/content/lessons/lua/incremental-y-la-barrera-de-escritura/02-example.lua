-- El paso ocurre dentro de la creacion de la tabla, no entre lineas.
for i = 1, 200000 do
  local punto = { x = i, y = i * 2 }   -- aqui puede correr un paso del GC
  procesar(punto)
end

-- Un bucle sin asignacion no avanza el recolector en absoluto:
local suma = 0
for i = 1, 1e8 do suma = suma + i end  -- cero pasos de recoleccion
