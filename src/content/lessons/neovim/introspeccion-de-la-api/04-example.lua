vim.print(vim.api.nvim_get_keymap("n"))            -- mapeos de modo Normal
vim.print(vim.api.nvim_get_autocmds({ event = "BufWritePre" }))
vim.print(vim.api.nvim_get_commands({}))           -- comandos de usuario
vim.print(vim.api.nvim_get_hl(0, { name = "Comment" }))
