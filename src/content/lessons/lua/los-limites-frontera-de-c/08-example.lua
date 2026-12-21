local temporizador = vim.uv.new_timer()
temporizador:start(200, 0, function()
  -- Contexto rapido: aqui no se cede ni se llama a casi nada de la API
  vim.schedule(function()
    -- Contexto normal: aqui si vive la tarea que puede esperar
    lanzar(procesar_resultado)
  end)
end)
