local partes = {}
for i = 1, 100000 do
  partes[#partes + 1] = tostring(i)
end
local buf = table.concat(partes, ",")
