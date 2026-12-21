local f = io.open(ruta)      -- si falla, f es nil y nadie se entera
local datos = f:read("a")    -- error a dos lineas de distancia, sin la ruta
