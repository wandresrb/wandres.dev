-- Una ventana que crece hacia arriba desde el cursor:
-- fijamos su esquina inferior izquierda una linea por encima
vim.api.nvim_open_win(buf, false, {
  relative = "cursor",
  anchor = "SW",
  row = -1,
  col = 0,
  width = 50,
  height = 8,
})
