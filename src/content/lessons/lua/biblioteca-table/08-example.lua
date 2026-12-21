local buf, n = {}, 0
local function emitir(s) n = n + 1; buf[n] = s end

emitir("cabecera"); emitir("cuerpo"); emitir("pie")
local salida = table.concat(buf, "\n", 1, n)
n = 0   -- reinicio sin reasignar: la tabla se reaprovecha entera
