local t = { a = 1, b = 2 }

print(t.a, t.c)     --> 1   nil    (c nunca existio)
t.a = nil
print(t.a)          --> nil        (a ya no existe)

for k in pairs(t) do print(k) end   --> solo imprime b
