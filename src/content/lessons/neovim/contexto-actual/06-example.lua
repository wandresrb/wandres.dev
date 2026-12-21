print(vim.fn.expand("%:t"), vim.fn.expand("<cword>"))
print(vim.fn.mode(), api.nvim_get_mode().blocking)
print(vim.inspect(api.nvim_buf_get_mark(0, "<")))
