local partes = {}
for i = 1, 1000 do partes[#partes + 1] = tostring(i) end
local resultado = table.concat(partes, ",")
