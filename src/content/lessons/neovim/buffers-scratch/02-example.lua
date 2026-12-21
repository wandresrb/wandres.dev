local api = vim.api

-- la forma corta
local buf = api.nvim_create_buf(false, true)

-- practicamente equivalente, escrito a mano
local buf2 = api.nvim_create_buf(false, false)
vim.bo[buf2].buftype   = "nofile"
vim.bo[buf2].bufhidden = "hide"
vim.bo[buf2].swapfile  = false
vim.bo[buf2].modeline  = false
