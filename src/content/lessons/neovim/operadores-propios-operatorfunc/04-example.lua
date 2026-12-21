local ops = require('dios.ops')

-- El mismo mapeo sirve para normal y para visual
vim.keymap.set({ 'n', 'x' }, 'gz', ops.ordenar,
  { expr = true, desc = 'Ordenar las líneas del movimiento o la selección' })

-- Duplicar el operador lo aplica a la línea actual, como dd o yy
vim.keymap.set('n', 'gzz', function() return ops.ordenar() .. '_' end,
  { expr = true, desc = 'Ordenar la línea actual' })
