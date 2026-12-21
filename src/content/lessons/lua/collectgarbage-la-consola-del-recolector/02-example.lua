local antes = collectgarbage("count")
local datos = {}
for i = 1, 100000 do datos[i] = { id = i } end
local despues = collectgarbage("count")
print(string.format("%.1f KB para 100000 tablas", despues - antes))
