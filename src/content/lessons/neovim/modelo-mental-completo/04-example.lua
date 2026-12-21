-- Los tres relojes del ciclo, observables desde Lua
vim.api.nvim_create_autocmd("TextChanged", {          -- 1. el editor notifica
  callback = function(a) vim.g.ultimo_cambio = a.buf end,
})

local t = vim.uv.new_timer()                          -- 2. libuv, contexto rapido
t:start(1000, 0, function()
  -- Aqui NO puedes tocar el editor: estas fuera del punto seguro del bucle
  vim.schedule(function()                             -- 3. vuelta al hilo del editor
    vim.api.nvim_echo({ { "un segundo despues" } }, false, {})
  end)
end)
