local f = assert(io.open("registro.txt", "r"))

local todo   = f:read("a")     -- el fichero entero en una cadena
f:seek("set", 0)               -- volver al principio
local primera = f:read("l")    -- una linea sin el salto
local dos, tres = f:read("l", "l")   -- varios formatos en una llamada

print(f:seek("end"))           -- devuelve el tamano en bytes
f:close()
