-- Mapeo que solo existe donde hay un cliente LSP enganchado
vim.api.nvim_create_autocmd('LspAttach', {
  group = vim.api.nvim_create_augroup('mis_teclas_lsp', { clear = true }),
  callback = function(ev)
    vim.keymap.set('n', '<leader>cf', function()
      vim.lsp.buf.format({ async = true })
    end, { buffer = ev.buf, desc = 'Formatear con el LSP' })
  end,
})
