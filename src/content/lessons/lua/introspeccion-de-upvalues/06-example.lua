local function par()
  local n = 0
  return function() return n end, function() n = n + 1 end
end

local leer, subir = par()
local otro_leer = (par())

print(debug.upvalueid(leer, 1) == debug.upvalueid(subir, 1))       --> true
print(debug.upvalueid(leer, 1) == debug.upvalueid(otro_leer, 1))   --> false
