-- dentro del callback de FileType, en vez de la línea de treesitter:
if #vim.lsp.get_clients({ bufnr = args.buf, method = "textDocument/foldingRange" }) > 0 then
  vim.wo[0][0].foldexpr = "v:lua.vim.lsp.foldexpr()"
end
