if client:supports_method("textDocument/codeLens") then
  -- Una linea. Sin autocomandos de refresco, sin temporizadores.
  vim.lsp.codelens.enable(true, { bufnr = buf })
end
