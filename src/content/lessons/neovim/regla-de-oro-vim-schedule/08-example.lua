t:start(100, 0, function()
  -- Legal sin schedule: nvim_get_mode está marcada api-fast
  local modo = vim.api.nvim_get_mode().mode
  if modo == "i" then return end   -- en inserción, ni molestamos
  vim.schedule(function() vim.notify("listo") end)
end)
