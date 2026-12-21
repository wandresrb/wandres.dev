-- Patron de dos fases: FileType clasifica, el autocomando de buffer actua
vim.api.nvim_create_autocmd("FileType", {
  group = vim.api.nvim_create_augroup("dios_prosa", { clear = true }),
  pattern = { "markdown", "text", "gitcommit" },
  callback = function(args)
    vim.bo[args.buf].textwidth = 80
    vim.wo.spell = true

    -- A partir de aqui, solo para ESTE buffer
    vim.api.nvim_create_autocmd("InsertLeave", {
      buffer = args.buf,
      desc = "Guarda la prosa al salir de insercion",
      callback = function(ev)
        if vim.bo[ev.buf].modified and vim.api.nvim_buf_get_name(ev.buf) ~= "" then
          vim.cmd.write({ mods = { silent = true } })
        end
      end,
    })
  end,
})
