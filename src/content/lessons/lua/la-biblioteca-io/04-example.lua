local f = assert(io.open("datos.bin", "rb"))
-- ... trabajo ...
f:close()

-- Lua 5.4: cierre atado al ambito lexico, incluso si hay error
do
  local g <close> = assert(io.open("datos.bin", "rb"))
  local cabecera = g:read(8)
end   -- aqui g ya esta cerrado, pase lo que pase dentro del bloque
