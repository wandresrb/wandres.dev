local VACIO = setmetatable({}, { __tostring = function() return "VACIO" end })

local config = { color = "azul", borde = VACIO }

local function leer(t, k)
  local v = t[k]
  if v == nil then return nil, "sin configurar"
  elseif v == VACIO then return nil, "configurado a vacio"
  else return v end
end
