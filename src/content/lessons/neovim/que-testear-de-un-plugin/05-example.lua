-- adaptador.lua: traduce estado del editor a datos y de vuelta, sin decidir nada
local nucleo = require("miplugin.nucleo")
local M = {}

function M.renombrar_en_cursor(nombre)
  local buf = vim.api.nvim_get_current_buf()
  local fila = vim.api.nvim_win_get_cursor(0)[1]
  local actual = vim.api.nvim_buf_get_lines(buf, fila - 1, fila, false)[1] or ""
  local nueva, err = nucleo.renombrar(actual, nombre)
  if not nueva then
    return vim.notify(err, vim.log.levels.WARN)
  end
  vim.api.nvim_buf_set_lines(buf, fila - 1, fila, false, { nueva })
end

return M
