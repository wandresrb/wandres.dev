local ancho, alto = 60, 12
local win = api.nvim_open_win(buf, true, {
  relative = "editor",
  width    = ancho,
  height   = alto,
  row      = math.floor((vim.o.lines - alto) / 2) - 1,
  col      = math.floor((vim.o.columns - ancho) / 2),
  style    = "minimal",
  border   = "rounded",
  title    = " resultados ",
  title_pos = "center",
  zindex   = 50,
})
