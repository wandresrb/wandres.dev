-- Reemplazar el contenido de un buffer que ni siquiera esta visible
local buf = vim.api.nvim_create_buf(false, true)   -- no listado, scratch
vim.api.nvim_buf_set_lines(buf, 0, -1, false, { "primera", "segunda" })

-- Indices basados en cero y final exclusivo: la convencion de toda la API
local primeras = vim.api.nvim_buf_get_lines(buf, 0, 2, false)

-- Los errores de la API son errores de Lua, capturables
local ok, err = pcall(vim.api.nvim_buf_set_lines, 9999, 0, -1, false, {})
if not ok then
  vim.notify("buffer invalido: " .. tostring(err), vim.log.levels.WARN)
end
