local ErrorIO = {}
ErrorIO.__index = ErrorIO
ErrorIO.__tostring = function(e)
  return string.format("[%s] %s: %s", e.clase, e.operacion, e.ruta)
end

local function lanzarIO(operacion, ruta)
  error(setmetatable({ clase = "io", operacion = operacion, ruta = ruta }, ErrorIO))
end
