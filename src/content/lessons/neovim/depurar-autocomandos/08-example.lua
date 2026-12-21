-- Orden explicito: un suscriptor que secuencia, en vez de dos que compiten
vim.api.nvim_create_autocmd("BufWritePre", {
  group = vim.api.nvim_create_augroup("dios_pipeline_guardado", { clear = true }),
  desc = "Saneado y formato en secuencia determinista",
  callback = function(args)
    require("dios.saneado").quitar_espacios(args.buf)
    require("dios.formato").aplicar(args.buf)
  end,
})
