local hl = vim.api.nvim_get_hl(0, { name = "Comment" })
hl.italic = true
vim.api.nvim_set_hl(0, "Comment", hl)
