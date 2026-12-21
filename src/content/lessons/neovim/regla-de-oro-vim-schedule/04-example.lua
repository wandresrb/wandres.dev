t:start(100, 0, function()
  local calculo = 2 + 2            -- Lua puro: seguro aquí
  vim.schedule(function()
    vim.api.nvim_buf_set_lines(0, 0, -1, false, { "resultado " .. calculo })
  end)
end)
