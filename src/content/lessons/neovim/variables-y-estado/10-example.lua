vim.api.nvim_create_autocmd({ "BufDelete", "BufWipeout" }, {
  group = vim.api.nvim_create_augroup("invalidar_raiz", { clear = true }),
  callback = function(args) require("mi.estado").olvidar(args.buf) end,
})
