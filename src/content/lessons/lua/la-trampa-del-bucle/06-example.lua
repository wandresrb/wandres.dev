local fs = {}
local i = 1                       -- una sola variable para todo el bucle
while i <= 3 do
  fs[i] = function() return i end -- las tres capturan la MISMA
  i = i + 1
end
print(fs[1](), fs[2](), fs[3]())  --> 4  4  4
