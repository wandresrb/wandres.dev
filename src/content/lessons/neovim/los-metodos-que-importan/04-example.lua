local params = vim.lsp.util.make_position_params(0, "utf-8")

-- Definicion: la respuesta puede venir en tres formas distintas.
vim.lsp.buf_request(0, "textDocument/definition", params, function(err, res)
  if err or not res then return end
  local destinos = vim.islist(res) and res or { res }
  vim.print(#destinos .. " destinos")
end)

-- Referencias: el contexto decide si la declaracion cuenta como referencia.
local p2 = vim.tbl_extend("force", params, { context = { includeDeclaration = false } })
vim.lsp.buf_request(0, "textDocument/references", p2, function(_, res)
  vim.fn.setqflist(vim.lsp.util.locations_to_items(res or {}, "utf-8"))
end)
