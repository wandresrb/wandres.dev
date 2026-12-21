local fs = {}
local i = 1
while i <= 3 do
  local copia = i                    -- local del cuerpo: una por vuelta
  fs[i] = function() return copia end
  i = i + 1
end
print(fs[1](), fs[2](), fs[3]())     --> 1  2  3
