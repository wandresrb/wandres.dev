-- Un objeto de texto nuevo: el contenido íntegro del buffer
vim.keymap.set({ 'o', 'x' }, 'ie', function()
  vim.cmd('normal! ggVG')
end, { desc = 'Objeto de texto: el archivo entero' })
