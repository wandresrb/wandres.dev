-- leer y mover el cursor de OTRA ventana, sin entrar en ella
local pos = api.nvim_win_get_cursor(otra_win)   -- { fila_base1, col_base0 }
api.nvim_win_set_cursor(otra_win, { pos[1] + 1, 0 })

-- traducir a coordenadas de lineas de la API: restar 1 a la fila
local linea = api.nvim_buf_get_lines(
  api.nvim_win_get_buf(otra_win), pos[1] - 1, pos[1], true)[1]
