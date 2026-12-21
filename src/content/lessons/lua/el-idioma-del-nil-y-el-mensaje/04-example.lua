-- Ambiguo: no distingue clave ausente de valor nulo almacenado
local function leerMal(cfg, clave) return cfg[clave] end

-- Sin ambiguedad: el estado va primero y el valor despues
local function leer(cfg, clave)
  if cfg[clave] == nil then return false, "clave ausente: " .. clave end
  return true, cfg[clave]
end
