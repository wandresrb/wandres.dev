local ceros = setmetatable({}, {__index = function() return 0 end})

ceros.a = ceros.a + 1        -- 0 + 1, sin inicializar nada antes
ceros.a = ceros.a + 1
print(ceros.a, ceros.b)      --> 2  0
