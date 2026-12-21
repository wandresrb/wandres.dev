local grupo = vim.api.nvim_create_augroup("dios_formato", { clear = true })

vim.api.nvim_create_autocmd("BufWritePre", {
  group = grupo,
  pattern = { "*.lua", "*.rs" },
  desc = "Formatea antes de escribir al disco",
  callback = function(args)
    vim.lsp.buf.format({ bufnr = args.buf, timeout_ms = 2000 })
  end,
})
