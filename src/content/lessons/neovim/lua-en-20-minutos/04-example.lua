local a, b = "opt", "opt"
print(a == b)            --> true   las cadenas se internan

local t1, t2 = { 1, 2 }, { 1, 2 }
print(t1 == t2)          --> false  dos objetos distintos
print(t1 == t1)          --> true   identidad
print(vim.deep_equal(t1, t2))  --> true   comparar por contenido es cosa tuya
