-- mal: acumula error y no cuadra la caja
local total = 0.0
for _ = 1, 10 do total = total + 0.1 end
print(total == 1.0)                           --> false

-- bien: enteros en la unidad minima, division solo al presentar
local centimos = 0
for _ = 1, 10 do centimos = centimos + 10 end
print(centimos == 100)                        --> true
print(string.format("%.2f", centimos / 100))  --> 1.00
