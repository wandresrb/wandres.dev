-- Aplanar: se paga una vez, se ahorra en cada llamada
local function derivar(base)
  local clase = {}
  for k, v in pairs(base) do clase[k] = v end
  clase.__index = clase
  return clase
end
