local api = vim.api

local tab = api.nvim_get_current_tabpage()
local win = api.nvim_get_current_win()
local buf = api.nvim_get_current_buf()

-- siempre cierto
assert(buf == api.nvim_win_get_buf(win))
