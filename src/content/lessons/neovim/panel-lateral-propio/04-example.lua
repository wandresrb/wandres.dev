local function crear_buf()
  if buf_vivo() then return M.buf end
  M.buf = api.nvim_create_buf(false, true)   -- no listado, scratch
  vim.bo[M.buf].filetype = "panelinfo"
  vim.bo[M.buf].modifiable = false
  vim.keymap.set("n", "q", function() M.cerrar() end,
    { buffer = M.buf, nowait = true, desc = "cerrar el panel" })
  return M.buf
end

local function crear_win()
  M.win = api.nvim_open_win(crear_buf(), false,
    { split = "right", win = 0, width = 34 })
  local wo = vim.wo[M.win][0]     -- indice doble: como :setlocal, sin plantilla
  wo.winfixwidth = true
  wo.number, wo.signcolumn = false, "no"
  wo.wrap, wo.cursorline = false, true
  wo.winhighlight = "Normal:NormalFloat"
  return M.win
end
