-- nucleo.lua: sin una sola mencion a vim, luego testeable en un instante
local M = {}

function M.renombrar(linea, nombre)
  if type(linea) ~= "string" or type(nombre) ~= "string" or nombre == "" then
    return nil, "argumentos invalidos"
  end
  local nueva, n = linea:gsub("([%a_][%w_]*)%s*=", nombre .. " =", 1)
  if n == 0 then return nil, "sin asignacion en la linea" end
  return nueva
end

return M
