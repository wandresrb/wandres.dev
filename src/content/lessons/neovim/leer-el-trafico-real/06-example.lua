vim.api.nvim_create_autocmd("LspRequest", {
  callback = function(args)
    local r = args.data.request
    vim.print(("[%s] id=%s %s"):format(r.type, args.data.request_id, r.method))
  end,
})

-- Y el vertido crudo de un unico metodo, cuando hace falta la carga util entera.
local orig = vim.lsp.handlers["textDocument/publishDiagnostics"]
vim.lsp.handlers["textDocument/publishDiagnostics"] = function(err, res, ctx, cfg)
  vim.fn.writefile(vim.split(vim.json.encode(res), "\n"), "/tmp/diag.json")
  return orig(err, res, ctx, cfg)
end
