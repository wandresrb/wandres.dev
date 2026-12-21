-- Solo en ventanas normales con fichero: nunca en flotantes ni en paneles
vim.api.nvim_create_autocmd({ "BufWinEnter", "WinNew" }, {
  callback = function(args)
    local win = vim.api.nvim_get_current_win()
    local flotante = vim.api.nvim_win_get_config(win).relative ~= ""
    local especial = vim.bo[args.buf].buftype ~= ""
    vim.wo[win].winbar = (flotante or especial) and "" or "%{%v:lua.MiBarra.winbar()%}"
  end,
})
