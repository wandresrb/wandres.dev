vim.api.nvim_create_user_command('TermHl', function()
  vim.api.nvim_open_term(0, {})
end, { desc = 'interpreta los códigos ANSI del buffer actual' })
