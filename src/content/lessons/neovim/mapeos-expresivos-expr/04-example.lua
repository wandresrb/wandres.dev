-- Devolver notación legible funciona: replace_keycodes ya está activo.
-- Este es el mapeo de la lección 3.2, que ahora entiendes por dentro:
vim.keymap.set('i', '<Tab>', function()
  return vim.fn.pumvisible() == 1 and '<C-n>' or '<Tab>'
end, { expr = true, desc = 'Completado: siguiente' })
