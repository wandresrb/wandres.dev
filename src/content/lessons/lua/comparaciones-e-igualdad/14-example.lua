local t = {}
t[2.0] = "dos"
print(t[2])                          --> dos     misma clave normalizada
t[math.huge] = "infinito"            -- permitido: es un valor concreto
-- t[0/0] = "x"                      --> error: table index is NaN
