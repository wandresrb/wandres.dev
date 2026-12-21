-- todo el buffer
local todo = api.nvim_buf_get_lines(buf, 0, -1, false)

-- las diez primeras lineas
local cabecera = api.nvim_buf_get_lines(buf, 0, 10, false)

-- solo la ultima linea
local ultima = api.nvim_buf_get_lines(buf, -2, -1, false)[1]

-- la linea del cursor: get_cursor devuelve fila en base UNO
local fila = api.nvim_win_get_cursor(0)[1]
local aqui = api.nvim_buf_get_lines(0, fila - 1, fila, true)[1]
