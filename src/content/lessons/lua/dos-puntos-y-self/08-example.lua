local accesos = 0
local registro = setmetatable({}, {
  __index = function(_, k) accesos = accesos + 1 ; return almacen[k] end
})

registro.pieza:usar()          -- accesos sube en 1
registro.pieza.usar(registro.pieza)  -- accesos sube en 2
