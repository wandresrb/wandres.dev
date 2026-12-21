{ "catppuccin/nvim", name = "catppuccin", priority = 1000, lazy = false },
{ "un/plugin-de-git", cond = function() return vim.fn.isdirectory(".git") == 1 end },
