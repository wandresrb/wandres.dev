local c = setmetatable({ saldo = 0 }, { __index = Cuenta })

c:depositar(100)        -- forma azucarada
c.depositar(c, 100)     -- forma desazucarada; idéntico resultado
