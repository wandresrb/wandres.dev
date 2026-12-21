-- No bloqueante: libuv arranca el proceso y el bucle sigue girando
vim.system({ "sleep", "3" }, { text = true }, function(obj)
  vim.schedule(function()
    vim.notify("código de salida: " .. obj.code)
  end)
end)
