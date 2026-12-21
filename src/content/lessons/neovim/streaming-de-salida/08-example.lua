local errores = 0
local total = 0

local function on_linea(linea)
  total = total + 1
  if linea:match('^error') then errores = errores + 1 end
  encolar(linea)
end
