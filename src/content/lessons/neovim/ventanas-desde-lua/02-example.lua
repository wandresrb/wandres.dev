local api = vim.api

local win = api.nvim_get_current_win()
local buf = api.nvim_win_get_buf(win)

-- todas las ventanas del editor, de todas las pestanas
local todas = api.nvim_list_wins()

-- solo las de la pestana actual
local aqui = api.nvim_tabpage_list_wins(0)

-- cambiar el buffer que muestra una ventana, sin moverte a ella
api.nvim_win_set_buf(win, otro_buf)
