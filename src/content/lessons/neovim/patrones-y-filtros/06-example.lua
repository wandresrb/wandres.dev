-- El buffer se quedo sin tipo tras escribirse: relanzar la deteccion.
-- nested = true para que el FileType resultante dispare a sus suscriptores.
vim.api.nvim_create_autocmd("BufWritePost", {
  group = vim.api.nvim_create_augroup("dios_redeteccion", { clear = true }),
  nested = true,
  desc = "Redetecta el tipo si falta, dejando que FileType se emita",
  callback = function(args)
    if vim.bo[args.buf].filetype == "" then
      vim.cmd("filetype detect")
    end
  end,
})
