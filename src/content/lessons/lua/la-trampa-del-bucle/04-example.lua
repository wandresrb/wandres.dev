local fs = {}
local i = 1
while i <= 3 do
  fs[i] = (function(copia)              -- el parametro es una variable nueva
    return function() return copia end
  end)(i)                               -- se invoca de inmediato con el valor
  i = i + 1
end
print(fs[1](), fs[2](), fs[3]())        --> 1  2  3
