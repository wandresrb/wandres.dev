vim.api.nvim_create_autocmd('BufWritePost', {
  pattern = '*.py',
  callback = function(ev) lintar(ev.buf) end,
})
