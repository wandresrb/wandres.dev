-- Sonda universal: que llega realmente y con que valores
vim.api.nvim_create_autocmd(
  { "BufReadPost", "BufWritePre", "FileType", "LspAttach", "User" },
  {
    group = vim.api.nvim_create_augroup("dios_sonda", { clear = true }),
    desc = "Traza de diagnostico, borrar cuando termines",
    callback = function(args)
      vim.notify(("%s | match=%s | buf=%d"):format(args.event, args.match, args.buf))
    end,
  }
)
