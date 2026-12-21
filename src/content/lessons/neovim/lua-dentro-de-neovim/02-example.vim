:lua vim.o.number = true
:lua =vim.bo.filetype
:=vim.fn.getcwd()
:lua for _, b in ipairs(vim.api.nvim_list_bufs()) do print(b) end
