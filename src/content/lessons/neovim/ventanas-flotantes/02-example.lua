-- 1. Un buffer sin fichero asociado, que Neovim descarta al cerrarse la ventana
local buf = vim.api.nvim_create_buf(false, true)  -- listed = false, scratch = true
vim.api.nvim_buf_set_lines(buf, 0, -1, false, { "hola", "desde una flotante" })

-- 2. Una vista sobre ese buffer, colocada por coordenadas
local win = vim.api.nvim_open_win(buf, true, {
  relative = "editor",
  width = 40,
  height = 2,
  row = 5,
  col = 10,
  style = "minimal",
  border = "rounded",
})
