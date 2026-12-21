local salida = vim.split(obj.stdout or '', '\n', { trimempty = true })
vim.fn.setqflist({}, ' ', {
  title = 'ruff (proyecto)',
  lines = salida,
  efm = [[%f:%l:%c: %m]],
})
