local viejo_G = _G
local _ENV = { print = viejo_G.print, _G = viejo_G }   -- entorno propio

x = 1                        -- va a la tabla nueva
print(x)                     --> 1
print(_G.x)                  --> nil   el entorno global no se ha tocado
_G.y = 2                     -- escribe en el global de verdad
print(y)                     --> nil   'y' se busca en la tabla nueva
