local original = vim.lsp.handlers["textDocument/definition"]

vim.lsp.handlers["textDocument/definition"] = function(err, result, ctx, config)
  if type(result) == "table" and vim.islist(result) then
    result = vim.tbl_filter(function(loc)
      local uri = loc.uri or loc.targetUri or ""
      return not uri:match("/generated/") and not uri:match("%.min%.js$")
    end, result)
  end
  return original(err, result, ctx, config)
end
