local api = vim.api
local M = { buf = nil, win = nil, grupo = nil, timer = nil }

local function buf_vivo() return M.buf and api.nvim_buf_is_valid(M.buf) end
local function win_viva() return M.win and api.nvim_win_is_valid(M.win) end
