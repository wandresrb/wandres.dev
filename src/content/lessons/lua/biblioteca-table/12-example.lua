local args = { 3, 5 }
print(math.max(table.unpack(args)))   --> 5

local p = table.pack(1, nil, 3)
print(p.n, #p)   --> 3   y un valor no fiable para la longitud
