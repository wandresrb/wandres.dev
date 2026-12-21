local cache = { diag = "", rama = "" }

-- Se recalcula cuando cambian los diagnosticos, no en cada redibujado
vim.api.nvim_create_autocmd("DiagnosticChanged", {
  callback = function(args)
    local c = vim.diagnostic.count(args.buf)
    local e = c[vim.diagnostic.severity.ERROR] or 0
    local w = c[vim.diagnostic.severity.WARN] or 0
    cache.diag = (e + w > 0) and string.format(" E%d W%d ", e, w) or ""
    vim.cmd.redrawstatus()
  end,
})

function M.diagnosticos() return cache.diag end
