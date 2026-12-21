local grupo = vim.api.nvim_create_augroup("formato_al_guardar", { clear = true })

vim.api.nvim_create_autocmd("BufWritePre", {
  group = grupo,
  callback = function(args)
    if vim.g.formato_desactivado or vim.b[args.buf].formato_desactivado then return end
    vim.lsp.buf.format({
      bufnr = args.buf,
      timeout_ms = 2000,
      filter = function(c) return c.name ~= "ts_ls" end,
    })
  end,
})

vim.api.nvim_create_user_command("FormatoAlternar", function()
  vim.g.formato_desactivado = not vim.g.formato_desactivado
  vim.notify("formato al guardar: " .. (vim.g.formato_desactivado and "off" or "on"))
end, { desc = "alterna el formateo automatico" })
