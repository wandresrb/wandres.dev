-- El servidor deja de anunciar formateo; que lo haga la herramienta del proyecto
vim.api.nvim_create_autocmd("LspAttach", {
  callback = function(args)
    local c = vim.lsp.get_client_by_id(args.data.client_id)
    if c and c.name == "lua_ls" then
      c.server_capabilities.documentFormattingProvider = false
    end
  end,
})
