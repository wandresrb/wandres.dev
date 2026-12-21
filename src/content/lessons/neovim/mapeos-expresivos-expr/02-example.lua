-- j y k se mueven por líneas visuales... salvo que haya un conteo
vim.keymap.set({ 'n', 'x' }, 'j', function()
  return vim.v.count > 0 and 'j' or 'gj'
end, { expr = true, silent = true, desc = 'Bajar por línea visual salvo con conteo' })

vim.keymap.set({ 'n', 'x' }, 'k', function()
  return vim.v.count > 0 and 'k' or 'gk'
end, { expr = true, silent = true, desc = 'Subir por línea visual salvo con conteo' })
