-- Coste innecesario: un closure nuevo en cada vuelta
for _, tarea in ipairs(cola) do
  local ok = pcall(function() ejecutar(tarea, contexto) end)
end

-- Sin asignaciones: la funcion y sus argumentos van por separado
for _, tarea in ipairs(cola) do
  local ok = pcall(ejecutar, tarea, contexto)
end
