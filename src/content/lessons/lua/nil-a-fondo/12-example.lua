local t = { 10, 20, 30, 40, 50 }
print(#t)          --> 5

t[3] = nil         -- agujero en la posicion 3
print(#t)          --> 5 o 2, ambos son respuestas legitimas

for i, v in ipairs(t) do print(i, v) end   --> solo 1 y 2: ipairs para en el hueco
