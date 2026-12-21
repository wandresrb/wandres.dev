local params = vim.lsp.util.make_position_params(0, "utf-8")

vim.lsp.buf_request(0, "textDocument/definition", params, function(err, result, ctx)
  if err or not result then return end
  local lista = vim.islist(result) and result or { result }
  vim.notify(("%d definicion(es) desde %s")
    :format(#lista, vim.lsp.get_client_by_id(ctx.client_id).name))
end)
