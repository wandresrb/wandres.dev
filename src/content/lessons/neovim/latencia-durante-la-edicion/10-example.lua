vim.diagnostic.config({
  update_in_insert = false,     -- no recalcular mientras escribes
  virtual_text = { severity = { min = vim.diagnostic.severity.WARN } },
  severity_sort = true,
})

vim.api.nvim_create_autocmd("LspAttach", {
  callback = function(args)
    local cliente = vim.lsp.get_client_by_id(args.data.client_id)
    if not cliente then return end
    if vim.b[args.buf].fichero_enorme then
      vim.lsp.buf_detach_client(args.buf, cliente.id)
      return
    end
    -- Costosos y opcionales: actualos solo donde compensan
    pcall(vim.lsp.semantic_tokens.stop, args.buf, cliente.id)
    vim.lsp.inlay_hint.enable(false, { bufnr = args.buf })
  end,
})
