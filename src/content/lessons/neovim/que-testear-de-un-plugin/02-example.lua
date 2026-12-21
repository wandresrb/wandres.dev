-- Dificil de testear: decision, lectura del editor y escritura, todo junto
local function renombrar_simbolo(nombre)
  local buf = vim.api.nvim_get_current_buf()
  local fila = vim.api.nvim_win_get_cursor(0)[1]
  local texto = vim.api.nvim_buf_get_lines(buf, fila - 1, fila, false)[1]
  local nueva = texto:gsub("([%a_][%w_]*)%s*=", nombre .. " =", 1)
  vim.api.nvim_buf_set_lines(buf, fila - 1, fila, false, { nueva })
  vim.notify("renombrado")
end
