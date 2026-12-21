local co = coroutine.create(function(tareas)
  for _, tarea in ipairs(tareas) do
    local ok, resultado = pcall(tarea)          -- se puede ceder dentro de pcall
    coroutine.yield(ok, resultado)              -- la corrutina sigue viva pase lo que pase
  end
end)
