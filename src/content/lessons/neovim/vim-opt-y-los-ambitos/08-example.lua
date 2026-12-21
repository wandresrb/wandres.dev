-- El numero de linea depende del buffer mostrado, pero es opcion de ventana
vim.api.nvim_create_autocmd({ "BufWinEnter", "WinEnter" }, {
  group = vim.api.nvim_create_augroup("numeros_por_ventana", { clear = true }),
  callback = function()
    local especial = vim.bo.buftype ~= ""
    vim.opt_local.number = not especial
    vim.opt_local.relativenumber = not especial
  end,
})
