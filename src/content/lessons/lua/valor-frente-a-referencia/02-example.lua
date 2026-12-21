local a = 10
local b = a
b = b + 1
print(a, b)        --> 10   11    (a no se enteró de nada)

local t = { n = 10 }
local u = t
u.n = u.n + 1
print(t.n, u.n)    --> 11   11    (t y u son la misma tabla)
