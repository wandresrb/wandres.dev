-- registro.lua
local M = {}
local Registro = {}
Registro.__index = Registro

function Registro:anotar(msg)
  self.n = self.n + 1
  self.salida:write(self.prefijo, msg, "\n")
end

function M.nuevo(salida, prefijo)
  return setmetatable({ salida = salida, prefijo = prefijo or "", n = 0 }, Registro)
end

return M
