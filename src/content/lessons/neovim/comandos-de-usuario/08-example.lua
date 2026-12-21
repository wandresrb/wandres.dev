local temas = { 'catppuccin', 'gruvbox', 'kanagawa', 'rose-pine', 'tokyonight' }

vim.api.nvim_create_user_command('Tema', function(opts)
  vim.cmd.colorscheme(opts.args)
end, {
  nargs = 1,
  desc = 'Cambia el tema activo',
  complete = function(lead)
    return vim.tbl_filter(function(t) return vim.startswith(t, lead) end, temas)
  end,
})
