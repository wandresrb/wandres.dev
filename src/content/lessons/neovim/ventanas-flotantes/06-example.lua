-- Borde manual: esquinas y lados en orden, empezando arriba a la izquierda
local borde = { "╭", "─", "╮", "│", "╯", "─", "╰", "│" }

-- Titulo en el borde superior, alineado al centro
local win = vim.api.nvim_open_win(buf, true, {
  relative = "editor", width = 60, height = 12, row = 3, col = 10,
  style = "minimal", border = borde,
  title = " Resultados ", title_pos = "center",
  zindex = 50,
})
vim.wo[win].winhighlight = "Normal:NormalFloat,FloatBorder:FloatBorder"
