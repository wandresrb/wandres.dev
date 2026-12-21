local aug = vim.api.nvim_create_augroup
local au = vim.api.nvim_create_autocmd

-- Resaltar brevemente lo que copias: confirma qué has cogido
au("TextYankPost", {
  group = aug("resaltar_yank", { clear = true }),
  callback = function() vim.hl.on_yank({ timeout = 200 }) end,
})

-- Volver a donde estabas la última vez que abriste el fichero
au("BufReadPost", {
  group = aug("recordar_posicion", { clear = true }),
  callback = function()
    local marca = vim.api.nvim_buf_get_mark(0, '"')
    if marca[1] > 0 and marca[1] <= vim.api.nvim_buf_line_count(0) then
      pcall(vim.api.nvim_win_set_cursor, 0, marca)
    end
  end,
})

-- Conservar los pliegues manuales entre sesiones (lección 1.7)
local vistas = aug("vistas", { clear = true })
au("BufWinLeave", { group = vistas, pattern = "?*", command = "silent! mkview" })
au("BufWinEnter", { group = vistas, pattern = "?*", command = "silent! loadview" })
