local function recolectar(origen)
  if not api.nvim_win_is_valid(origen) then return {} end
  local b = api.nvim_win_get_buf(origen)
  local nombre = vim.fn.fnamemodify(api.nvim_buf_get_name(b), ":t")
  local tipo = vim.bo[b].filetype
  return {
    "  PANEL", "",
    "  buffer   " .. b,
    "  archivo  " .. (nombre == "" and "sin nombre" or nombre),
    "  tipo     " .. (tipo == "" and "ninguno" or tipo),
    "  lineas   " .. api.nvim_buf_line_count(b),
    "  cursor   " .. api.nvim_win_get_cursor(origen)[1],
    "  ventana  " .. origen,
  }
end

local function render(origen)
  if not buf_vivo() or not win_viva() then return end
  local lineas = recolectar(origen)
  local cur = api.nvim_win_get_cursor(M.win)
  vim.bo[M.buf].modifiable = true
  api.nvim_buf_set_lines(M.buf, 0, -1, false, lineas)
  vim.bo[M.buf].modifiable = false
  vim.bo[M.buf].modified = false
  api.nvim_win_set_cursor(M.win, { math.min(cur[1], math.max(#lineas, 1)), 0 })
end
