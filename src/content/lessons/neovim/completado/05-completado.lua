vim.api.nvim_create_autocmd("LspAttach", {
  group = vim.api.nvim_create_augroup("completado_lsp", { clear = true }),
  callback = function(ev)
    -- autotrigger usa los triggerCharacters que declara el servidor
    -- (el punto, la flecha, los dos puntos dobles...).
    vim.lsp.completion.enable(true, ev.data.client_id, ev.buf, { autotrigger = true })

    -- La fuente "o" es el omnifunc, es decir, el LSP.
    vim.opt_local.complete:append("o")
  end,
})
