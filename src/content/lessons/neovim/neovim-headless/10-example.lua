-- tests/helpers.lua
local M = {}

function M.buffer(lineas, ft)
  local buf = vim.api.nvim_create_buf(false, true)          -- no listado, de usar y tirar
  vim.api.nvim_buf_set_lines(buf, 0, -1, false, lineas)
  if ft then vim.bo[buf].filetype = ft end
  return buf
end

function M.con_buffer(lineas, ft, fn)
  local buf = M.buffer(lineas, ft)
  local previo = vim.api.nvim_get_current_buf()
  vim.api.nvim_set_current_buf(buf)
  local ok, err = pcall(fn, buf)                            -- el fallo no impide limpiar
  if vim.api.nvim_buf_is_valid(previo) then vim.api.nvim_set_current_buf(previo) end
  vim.api.nvim_buf_delete(buf, { force = true })
  if not ok then error(err, 0) end
end

function M.lineas(buf) return vim.api.nvim_buf_get_lines(buf, 0, -1, false) end

return M
