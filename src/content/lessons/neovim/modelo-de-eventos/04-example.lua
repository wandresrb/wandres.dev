-- INCORRECTO: en BufReadPost el tipo de archivo aun no existe
vim.api.nvim_create_autocmd("BufReadPost", {
  callback = function(args)
    if vim.bo[args.buf].filetype == "python" then   -- casi siempre cadena vacia
      vim.bo[args.buf].shiftwidth = 4
    end
  end,
})

-- CORRECTO: FileType se emite justo despues de la deteccion
vim.api.nvim_create_autocmd("FileType", {
  pattern = "python",
  callback = function(args)
    vim.bo[args.buf].shiftwidth = 4
    vim.bo[args.buf].expandtab = true
  end,
})
