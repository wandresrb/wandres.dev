-- cursor de otra ventana, sin entrar en ella
local fila = api.nvim_win_get_cursor(otra_win)[1]

-- opciones con destino explicito
local envuelve = api.nvim_get_option_value("wrap", { win = otra_win })
local tipo     = api.nvim_get_option_value("filetype", { buf = otro_buf })

-- texto de otro buffer, sin mostrarlo
local lineas = api.nvim_buf_get_lines(otro_buf, 0, -1, false)

-- lineas visibles y geometria de otra ventana, de una sola vez
local info = vim.fn.getwininfo(otra_win)[1]
print(info.topline, info.botline, info.textoff)

-- alto en pantalla del texto de otra ventana, pliegues incluidos
local alto = api.nvim_win_text_height(otra_win, {}).all
