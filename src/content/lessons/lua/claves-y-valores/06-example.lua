local t = {}
t[3] = "entero"
for k in pairs(t) do print(math.type(k)) end   --> integer, no float
