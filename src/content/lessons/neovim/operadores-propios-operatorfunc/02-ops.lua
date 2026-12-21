local M = {}

function M.ordenar(kind)
  if kind == nil then
    vim.go.operatorfunc = "v:lua.require'dios.ops'.ordenar"
    return 'g@'
  end
  local ini = vim.api.nvim_buf_get_mark(0, '[')[1]
  local fin = vim.api.nvim_buf_get_mark(0, ']')[1]
  local lineas = vim.api.nvim_buf_get_lines(0, ini - 1, fin, false)
  table.sort(lineas)
  vim.api.nvim_buf_set_lines(0, ini - 1, fin, false, lineas)
end

return M
