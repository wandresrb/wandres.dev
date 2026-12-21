local ancho_ventana = vim.api.nvim_win_get_width(0)
local ancho_linea = vim.fn.strdisplaywidth(vim.api.nvim_get_current_line())
local hueco = math.max(10, ancho_ventana - ancho_linea - 6)
local mensaje = "el tipo esperado era numero y se recibio cadena"

if vim.fn.strdisplaywidth(mensaje) > hueco then
  mensaje = vim.fn.strcharpart(mensaje, 0, hueco - 1) .. "…"
end
