vim.api.nvim_create_autocmd('BufWritePre', {
  pattern = '*.lua',
  callback = function(ev) formatear(ev.buf) end,
})
