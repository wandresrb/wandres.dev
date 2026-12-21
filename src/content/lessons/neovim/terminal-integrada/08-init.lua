local map = vim.keymap.set
map("n", "<leader>tt", function() Snacks.terminal.toggle() end,            { desc = "Terminal" })
map("n", "<leader>tg", function() Snacks.terminal.toggle("lazygit") end,   { desc = "LazyGit" })
