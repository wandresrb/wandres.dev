vim.api.nvim_create_user_command('Ayuda', function(opts)
  vim.api.nvim_cmd({ cmd = 'help', args = opts.fargs, mods = opts.smods }, {})
end, {
  nargs = '?',
  complete = 'help',
  desc = 'Ayuda que respeta vertical, tab y silent',
})
