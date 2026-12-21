local publicar = vim.lsp.handlers["textDocument/publishDiagnostics"]
local silenciados = { ["unused-local"] = true, ["missing-fields"] = true }

vim.lsp.handlers["textDocument/publishDiagnostics"] = function(err, result, ctx, config)
  if result and result.diagnostics then
    result.diagnostics = vim.tbl_filter(function(d)
      local codigo = type(d.code) == "table" and d.code.value or d.code
      return not silenciados[codigo]
    end, result.diagnostics)
  end
  return publicar(err, result, ctx, config)
end
