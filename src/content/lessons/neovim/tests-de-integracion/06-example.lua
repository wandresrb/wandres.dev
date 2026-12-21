vim.api.nvim_input("<CR>")             -- asincrono: aqui NO ha pasado nada todavia
vim.wait(200, function()               -- hay que esperar a la consecuencia observable
  return vim.api.nvim_get_mode().mode == "n"
end)
