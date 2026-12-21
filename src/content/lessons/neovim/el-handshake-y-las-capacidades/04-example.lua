local c = vim.lsp.get_clients({ bufnr = 0 })[1]

-- Que sabe hacer este servidor, exactamente, en esta sesion.
vim.print(vim.tbl_keys(c.server_capabilities))

-- Comprobacion puntual antes de mapear una tecla que si no fallaria en silencio.
-- Nota: renombrar YA esta en grn de fabrica. Aqui la tecla es solo el ejemplo;
-- lo que importa es el patron de preguntar antes de mapear.
if c:supports_method("textDocument/rename") then
  vim.keymap.set("n", "<leader>cr", vim.lsp.buf.rename, { buffer = 0 })
end

-- El modo de sincronizacion negociado: 1 es completo, 2 es incremental.
vim.print(c.server_capabilities.textDocumentSync)
