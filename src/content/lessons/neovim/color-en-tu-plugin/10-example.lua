local ns = vim.api.nvim_create_namespace("MiPlugin")
vim.api.nvim_set_hl(ns, "Normal", { fg = "#cdd6f4", bg = "#181825" })
vim.api.nvim_win_set_hl_ns(win, ns)
