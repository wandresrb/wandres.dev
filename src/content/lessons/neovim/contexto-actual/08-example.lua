-- ejecutar en el contexto de otra ventana
local topline = api.nvim_win_call(otra_win, function()
  return vim.fn.line("w0")
end)

-- ejecutar en el contexto de otro buffer
api.nvim_buf_call(otro_buf, function()
  vim.cmd("silent! %s/\\s\\+$//e")
end)
