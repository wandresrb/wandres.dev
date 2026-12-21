vim.lsp.config("*", {
  capabilities = {
    textDocument = { semanticTokens = { multilineTokenSupport = true } },
  },
})
