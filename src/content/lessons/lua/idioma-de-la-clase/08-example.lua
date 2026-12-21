function Cuenta.__tostring(c) return c.titular .. " tiene " .. c.saldo end
print(tostring(c))   --> funciona: __tostring está en la metatabla directa
