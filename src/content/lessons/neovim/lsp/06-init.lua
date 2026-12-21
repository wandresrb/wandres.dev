vim.lsp.config("*", {
  root_markers = { ".git" },
  capabilities = {
    textDocument = { semanticTokens = { multilineTokenSupport = true } },
  },
})
